import { InjectionToken } from "@angular/core";
import { IIntakeAndOutputInputTable } from "../models/common";
import { FormGroup } from "@angular/forms";
import { IMonitoringInputTableForm } from "../models/forms";

export const INTAKE_AND_OUTPUT_INPUT_TABLE_TOKEN = new InjectionToken<
	IIntakeAndOutputInputTable<FormGroup<IMonitoringInputTableForm>["value"]>
>("intake-and-output-input-table-token");
