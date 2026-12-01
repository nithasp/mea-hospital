import { ElementRef, Injectable, TemplateRef } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";

@Injectable()
export class DownloadedReportHelper {
	constructor(private _translocoService: TranslocoService) {}

	getTableColumnHeaders(
		statusTemplate: TemplateRef<ElementRef<HTMLElement>>,
		actionTemplate: TemplateRef<ElementRef<HTMLElement>>,
		conditionTemplate: TemplateRef<ElementRef<HTMLElement>>
	) {
		return [
			{
				columnLabel: this._translocoService.selectTranslate("create_date_and_time", {}, "report"),
				valueFieldPath: ["createdAt"],
				fieldId: "createdAt",
				width: "100px",
				visible: true,
				disabled: true,
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("report_name", {}, "report"),
				valueFieldPath: ["reportName"],
				fieldId: "reportName",
				width: "220px",
				visible: true,
				disabled: true,
				show: true
			},
			// {
			// 	columnLabel: this._translocoService.selectTranslate("condition", {}, "report"),
			// 	valueFieldPath: ["condition"],
			// 	fieldId: "condition",
			// 	width: "100px",
			// 	visible: true,
			// 	disabled: true,
			// 	show: true,
			// 	cellTemplate: conditionTemplate
			// },
			{
				columnLabel: this._translocoService.selectTranslate("status", {}, "report"),
				valueFieldPath: ["canDownloadStatus"],
				fieldId: "status",
				width: "100px",
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: statusTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "report"),
				valueFieldPath: null,
				fieldId: "action",
				width: "140px",
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: actionTemplate
			}
		];
	}
}
