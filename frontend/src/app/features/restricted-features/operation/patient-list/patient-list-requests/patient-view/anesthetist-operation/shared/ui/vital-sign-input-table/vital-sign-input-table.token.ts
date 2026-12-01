import { InjectionToken } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { VitalSignInputTableForm } from "../models/forms";
import { IInputTable } from "../models/common";

export const VITAL_SIGN_INPUT_TABLE_TOKEN = new InjectionToken<IInputTable<FormGroup<VitalSignInputTableForm>["value"]>>("vital-sign-input-table-token");
