import { InjectionToken } from "@angular/core";
import { IAnesthetistOperationForm } from "../../shared/ui/models/common/anesthetist-operation-form.interface";

export const POST_OPERATION_FORM_TOKEN = new InjectionToken<IAnesthetistOperationForm>('post-operation-form-token');