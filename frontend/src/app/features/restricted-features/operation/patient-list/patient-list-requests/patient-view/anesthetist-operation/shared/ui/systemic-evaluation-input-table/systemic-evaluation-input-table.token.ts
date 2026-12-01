import { InjectionToken } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { IInputTable } from "../models/common";
import { ISystemicEvaluationInputTableForm } from "../models/forms";

export const SYSTEMIC_EVALUATION_INPUT_TABLE_TOKEN = new InjectionToken<
	IInputTable<FormGroup<ISystemicEvaluationInputTableForm>["value"]>
>("systemic-evaluation-input-token");
