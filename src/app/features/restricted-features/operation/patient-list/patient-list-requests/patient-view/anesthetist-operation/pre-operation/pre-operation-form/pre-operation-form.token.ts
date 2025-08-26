import { InjectionToken } from "@angular/core";
import { IAnesthetistOperationForm } from "../../shared/ui/models/common/anesthetist-operation-form.interface";

export const PRE_OPERATION_FORM_TOKEN = new InjectionToken<IAnesthetistOperationForm>('pre-operation-form-token');