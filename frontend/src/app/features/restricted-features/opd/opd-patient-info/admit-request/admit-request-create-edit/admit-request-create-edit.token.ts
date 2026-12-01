import { InjectionToken } from "@angular/core";
import { IAdmitRequestCreateEdit } from "../shared/models/interfaces";
import { FormGroup } from "@angular/forms";
import { IOpdDoctorAdmitRequestForm } from "@shared/models/forms/opd-doctor-admit-request.form";

export const ADMIT_REQUEST_CREATE_EDIT_TOKEN = new InjectionToken<IAdmitRequestCreateEdit<FormGroup<IOpdDoctorAdmitRequestForm>['value']>>('admit-request-create-edit-token')