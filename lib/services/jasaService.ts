import { auth, db } from "@/lib/firebase";
import {
  equalTo,
  get,
  onValue,
  orderByChild,
  push,
  query,
  ref,
  runTransaction,
  update,
} from "firebase/database";
import type {
  JasaCategory,
  JasaOrder,
  JasaOrderStatus,
  JasaProvider,
  JasaService,
} from "@/types/jasa";

type FirebaseRecord = Record<string, unknown>;
type ListenerError = (error: Error) => void;
const orderStatuses: JasaOrderStatus[] = ["pending", "accepted", "rejected", "in_progress", "completed"];

function isRecord(value: unknown): value is FirebaseRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseJasaOrder(id: string, value: unknown): JasaOrder | null {
  if (!isRecord(value)) return null;
  const { status } = value;
  if (
    typeof value.serviceId !== "string" ||
    typeof value.serviceName !== "string" ||
    typeof value.categoryId !== "string" ||
    typeof value.customerId !== "string" ||
    typeof value.customerName !== "string" ||
    typeof value.providerId !== "string" ||
    typeof value.providerName !== "string" ||
    typeof value.priceFrom !== "number" ||
    typeof value.address !== "string" ||
    typeof value.schedule !== "string" ||
    typeof value.notes !== "string" ||
    typeof value.createdAt !== "number" ||
    typeof value.updatedAt !== "number" ||
    typeof status !== "string" ||
    !orderStatuses.includes(status as JasaOrderStatus)
  ) {
    return null;
  }
  return { ...(value as unknown as JasaOrder), id };
}

export function toJasaCategoryId(name: string): string {
  return name
    .trim()
    .toLocaleLowerCase("id-ID")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function listenJasaCategories(
  onData: (categories: JasaCategory[]) => void,
  onError: ListenerError,
): () => void {
  return onValue(
    ref(db, "categories/jasa"),
    (snapshot) => {
      const value: unknown = snapshot.val();
      const names = Array.isArray(value)
        ? value.filter((item): item is string => typeof item === "string")
        : isRecord(value)
          ? Object.keys(value)
          : [];

      const categories = names
        .map((name) => ({ id: toJasaCategoryId(name), name }))
        .filter((category) => category.id.length > 0)
        .sort((a, b) => a.name.localeCompare(b.name, "id"));
      onData(categories);
    },
    onError,
  );
}

export function listenJasaServices(
  onData: (services: JasaService[]) => void,
  onError: ListenerError,
): () => void {
  return onValue(
    ref(db, "jasaServices"),
    (snapshot) => {
      const value: unknown = snapshot.val();
      if (!isRecord(value)) {
        onData([]);
        return;
      }

      const services = Object.entries(value)
        .flatMap(([id, raw]) => {
          if (!isRecord(raw)) return [];
          const {
            name,
            categoryId,
            description,
            priceFrom,
            providerId,
            providerName,
            status,
            createdAt,
            orders,
          } = raw;

          if (
            typeof name !== "string" ||
            typeof categoryId !== "string" ||
            typeof description !== "string" ||
            typeof priceFrom !== "number" ||
            typeof providerId !== "string" ||
            typeof providerName !== "string" ||
            status !== "active" ||
            typeof createdAt !== "number"
          ) {
            return [];
          }

          return [{
            id,
            name,
            categoryId,
            description,
            priceFrom,
            providerId,
            providerName,
            status,
            createdAt,
            orders: typeof orders === "number" ? orders : 0,
          }];
        })
        .sort((a, b) => (b.orders ?? 0) - (a.orders ?? 0));
      onData(services);
    },
    onError,
  );
}

export function listenJasaProviders(
  onData: (providers: JasaProvider[]) => void,
  onError: ListenerError,
): () => void {
  return onValue(
    ref(db, "jasaProviders"),
    (snapshot) => {
      const value: unknown = snapshot.val();
      if (!isRecord(value)) {
        onData([]);
        return;
      }

      const providers = Object.entries(value).flatMap(([id, raw]) => {
        if (!isRecord(raw) || typeof raw.displayName !== "string") return [];
        const categoryIds = Array.isArray(raw.serviceCategoryIds)
          ? raw.serviceCategoryIds.filter((item): item is string => typeof item === "string")
          : isRecord(raw.serviceCategoryIds)
            ? Object.entries(raw.serviceCategoryIds)
                .filter(([, enabled]) => enabled === true)
                .map(([categoryId]) => categoryId)
            : [];
        return [{
          id,
          displayName: raw.displayName,
          area: typeof raw.area === "string" ? raw.area : "",
          serviceCategoryIds: categoryIds,
          active: raw.active === true,
          rating: typeof raw.rating === "number" ? raw.rating : undefined,
          completedJobs: typeof raw.completedJobs === "number" ? raw.completedJobs : undefined,
        }];
      });
      onData(providers);
    },
    onError,
  );
}

export async function publishJasaService(input: {
  name: string;
  categoryId: string;
  description: string;
  priceFrom: number;
  providerName: string;
  providerArea: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Silakan masuk terlebih dahulu.");
  const userSnapshot = await get(ref(db, `users/${user.uid}`));
  const role = userSnapshot.val()?.role;
  if (!userSnapshot.exists() || (role !== "jasa" && role !== "seller")) {
    throw new Error("Akun ini belum terdaftar sebagai penyedia jasa.");
  }

  const serviceRef = push(ref(db, "jasaServices"));
  const serviceId = serviceRef.key;
  if (!serviceId) throw new Error("ID layanan tidak dapat dibuat.");

  const timestamp = Date.now();
  const updates: Record<string, unknown> = {
    [`jasaServices/${serviceId}`]: {
      name: input.name.trim(),
      categoryId: input.categoryId,
      description: input.description.trim(),
      priceFrom: input.priceFrom,
      providerId: user.uid,
      providerName: input.providerName.trim(),
      status: "active",
      createdAt: timestamp,
      orders: 0,
    },
    [`jasaProviders/${user.uid}/displayName`]: input.providerName.trim(),
    [`jasaProviders/${user.uid}/area`]: input.providerArea.trim(),
    [`jasaProviders/${user.uid}/serviceCategoryIds/${input.categoryId}`]: true,
    [`jasaProviders/${user.uid}/active`]: true,
  };

  await update(ref(db), updates);
  return serviceId;
}

export async function createJasaOrder(input: {
  service: JasaService;
  customerName: string;
  address: string;
  schedule: string;
  notes: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Silakan masuk terlebih dahulu untuk memesan.");
  if (input.service.providerId === user.uid) {
    throw new Error("Anda tidak dapat memesan layanan milik akun sendiri.");
  }

  const orderRef = push(ref(db, "jasaOrders"));
  const orderId = orderRef.key;
  if (!orderId) throw new Error("ID pesanan tidak dapat dibuat.");

  const timestamp = Date.now();
  const order: JasaOrder = {
    id: orderId,
    serviceId: input.service.id,
    serviceName: input.service.name,
    categoryId: input.service.categoryId,
    customerId: user.uid,
    customerName: input.customerName.trim(),
    providerId: input.service.providerId,
    providerName: input.service.providerName,
    priceFrom: input.service.priceFrom,
    address: input.address.trim(),
    schedule: input.schedule.trim(),
    notes: input.notes.trim(),
    status: "pending",
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await update(ref(db), {
    [`jasaOrders/${orderId}`]: order,
  });

  return orderId;
}

export function listenJasaOrders(
  field: "customerId" | "providerId",
  userId: string,
  onData: (orders: JasaOrder[]) => void,
  onError: ListenerError,
): () => void {
  const ordersQuery = query(ref(db, "jasaOrders"), orderByChild(field), equalTo(userId));
  return onValue(
    ordersQuery,
    (snapshot) => {
      const value: unknown = snapshot.val();
      if (!isRecord(value)) {
        onData([]);
        return;
      }

      const orders = Object.entries(value)
        .map(([id, raw]) => parseJasaOrder(id, raw))
        .filter((order): order is JasaOrder => order !== null)
        .sort((a, b) => b.createdAt - a.createdAt);
      onData(orders);
    },
    onError,
  );
}

export function listenJasaOrder(
  orderId: string,
  onData: (order: JasaOrder | null) => void,
  onError: ListenerError,
): () => void {
  return onValue(
    ref(db, `jasaOrders/${orderId}`),
    (snapshot) => {
      const value: unknown = snapshot.val();
      onData(parseJasaOrder(orderId, value));
    },
    onError,
  );
}

export async function updateJasaOrderStatus(
  orderId: string,
  providerId: string,
  nextStatus: JasaOrderStatus,
): Promise<void> {
  const orderRef = ref(db, `jasaOrders/${orderId}`);
  const result = await runTransaction(orderRef, (current: unknown) => {
    if (!isRecord(current) || current.providerId !== providerId) return;

    const currentStatus = current.status;
    const allowed =
      (currentStatus === "pending" && (nextStatus === "accepted" || nextStatus === "rejected")) ||
      (currentStatus === "accepted" && nextStatus === "in_progress") ||
      (currentStatus === "in_progress" && nextStatus === "completed");
    if (!allowed) return;

    return { ...current, status: nextStatus, updatedAt: Date.now() };
  });

  if (!result.committed) {
    throw new Error("Status pesanan berubah atau Anda tidak memiliki akses.");
  }
}
