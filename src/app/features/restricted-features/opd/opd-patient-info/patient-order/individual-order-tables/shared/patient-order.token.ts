import { InjectionToken } from "@angular/core";
import { IPatientOrder } from "./patient-order.interface";

export const PATIENT_ORDER_TOKEN = new InjectionToken<IPatientOrder>('patient-order-token');