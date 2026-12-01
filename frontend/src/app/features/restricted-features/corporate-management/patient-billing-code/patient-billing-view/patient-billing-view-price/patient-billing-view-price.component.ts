import { of } from "rxjs";

import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";

@Component({
	selector: "app-patient-billing-view-price",
	templateUrl: "./patient-billing-view-price.component.html",
	styleUrls: ["./patient-billing-view-price.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPatientBillingCode" }]
})
export class PatientBillingViewPriceComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() viewModalData: any;
	columns: any = [];
	columnSup: any = [];

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit(): void {
		//
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Condition Price *"),
				valueFieldPath: ["condition_price_ans"],
				fieldId: "condition_price_ans",
				width: "30%"
			},
			{
				columnLabel: of("OPD (%) *"),
				valueFieldPath: ["opd_ans"],
				fieldId: "opd_ans",
				width: "20%"
			},
			{
				columnLabel: of("IPD (%) *"),
				valueFieldPath: ["ipd_ans"],
				fieldId: "ipd_ans",
				width: "20%"
			},
			{
				columnLabel: of("From *"),
				valueFieldPath: ["from_ans"],
				fieldId: "from_ans",
				width: "30%"
			}
		];

		this.columnSup = [
			{
				columnLabel: of("Sequence"),
				valueFieldPath: ["sequence"],
				fieldId: "sequence",
				width: "10%"
			},
			{
				columnLabel: of("Code ID"),
				valueFieldPath: ["code_id"],
				fieldId: "code_id",
				width: "10%"
			},
			{
				columnLabel: of("Name"),
				valueFieldPath: ["condition_name"],
				fieldId: "condition_name",
				width: "35%"
			},
			{
				columnLabel: of("Condition Price"),
				valueFieldPath: ["condition_price_ans"],
				fieldId: "condition_price_ans",
				width: "25%"
			},
			{
				columnLabel: of("OPD (%)"),
				valueFieldPath: ["opd_ans"],
				fieldId: "opd_ans",
				width: "10%"
			},
			{
				columnLabel: of("IPD (%)"),
				valueFieldPath: ["ipd_ans"],
				fieldId: "ipd_ans",
				width: "10%"
			}
		];
	}
}
