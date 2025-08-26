import { InjectionToken } from "@angular/core";
import { IAnesthetistOperationForm } from "../../shared/ui/models/common";

export const INTRA_OPERATION_FORM_TOKEN = new InjectionToken<IAnesthetistOperationForm>('intra-operation-form-token');