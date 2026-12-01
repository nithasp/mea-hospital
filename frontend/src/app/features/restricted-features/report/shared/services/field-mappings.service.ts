import { Injectable } from "@angular/core";

import { FIELD_MAPPINGS } from "../../downloaded-reports/download-view-condition/field-mappings";

@Injectable({
	providedIn: "root"
})
export class FieldMappingsService {
	getFieldMappings(reportType: string) {
		return FIELD_MAPPINGS[reportType] || {};
	}
}
