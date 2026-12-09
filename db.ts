import Dexie, { type Table } from "dexie";
import type { Complaint } from "./types";
class AppDB extends Dexie {
  complaints!: Table<Complaint, number>;
  constructor() {
    super("resolve-ai");
    this.version(1).stores({ complaints: "++id, protocolo, empresa, reclamante, categoria, status, abertura" });
  }
}
export const db = new AppDB();
