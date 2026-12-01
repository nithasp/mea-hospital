import { InjectionToken } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { FamilyHistoryInputTableForm } from "./models/forms";
import { IInputTable } from "../models/common";

export const FAMILY_HISTORY_INPUT_TABLE_TOKEN = new InjectionToken<
	IInputTable<FormGroup<FamilyHistoryInputTableForm>["value"]["diseaseList"]>
>("family-history-input-table-token");
