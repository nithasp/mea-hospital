import { finalize } from "rxjs";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { MasterDataWrapperService } from "../../../setting/core/services/wrapper/master-data-wrapper.service";
import { HealthReportForm } from "../../core/models/forms/health-report.form";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { convertBuddhistDateTimeToUTCFormat } from "@shared/functions";
import { IDataFilterExcel } from "../../core/interfaces/http/IDataFilterExcel";

@Component({
	selector: "app-health-report",
	templateUrl: "./health-report.component.html",
	styleUrls: ["./health-report.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthReportComponent extends BaseComponent implements OnInit {
	formHealthReportGroup: FormGroup<HealthReportForm>;
	isProcessing = false;
	divisionOptions: AutoCompleteOption<IDataFilterExcel>[] = [];
	reportFormatOptions: AutoCompleteOption<any>[] = [
		{
			id: 1,
			value: "รายงานสุขภาพพนักงาน",
			data: null
		}
	];
	departmentList: any = [];
	dataFilterExcelList: any = [];

	constructor(
		private fb: FormBuilder,
		private masterDataWrapperService: MasterDataWrapperService,
		private utilityService: UtilityService,
		private healthCareWrapperService: HealthCareWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getData();
	}

	initializeForm() {
		this.formHealthReportGroup = this.fb.group<HealthReportForm>(new HealthReportForm());
	}

	setChipDivision(division: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.formHealthReportGroup.controls.filter_by.patchValue(division as Array<AutoCompleteOption<any>>);
	}

	removeChipDivision(division: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.formHealthReportGroup.controls.filter_by.patchValue(division as Array<AutoCompleteOption<any>>);
	}

	submitHandler() {
		this.formHealthReportGroup.markAllAsTouched();

		if (this.formHealthReportGroup.invalid) {
			return;
		}

		this.isProcessing = true;

		const payload: any = {
			...this.formHealthReportGroup.value,
			filter_by: this.formHealthReportGroup.controls.division.value,
			start_date: convertBuddhistDateTimeToUTCFormat(this.formHealthReportGroup.controls.start_date.value),
			end_date: convertBuddhistDateTimeToUTCFormat(this.formHealthReportGroup.controls.end_date.value)
		};

		const { division: _, ...selectedValue } = payload;

		this.healthCareWrapperService
			.exportEmployeeReport(selectedValue)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isProcessing = false))
			)
			.subscribe({
				next: response => {
					this.isProcessing = false;
					const link = document.createElement("a");
					link.href = response?.items;
					link.click();
				},
				error: err => {
					console.error("An error occurred while fetching excel:", err);
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	getData() {
		this.healthCareWrapperService.getDataFilterExcel()
    .pipe(this.pickFirstOrUntil())
    .subscribe({
			next: response => {
				this.divisionOptions = response;
			},
			error: err => {
				this.utilityService.displayErrorSnackbar(err);
			}
		});

		this.healthCareWrapperService.getDepartment()
    .pipe(this.pickFirstOrUntil())
    .subscribe({
			next: response => {
				this.departmentList = response;
			},
			error: err => {
				this.utilityService.displayErrorSnackbar(err);
			}
		});

		this.healthCareWrapperService.getDataFilterExcel()
    .pipe(this.pickFirstOrUntil())
    .subscribe({
			next: response => {
				this.dataFilterExcelList = response;
			},
			error: err => {
				this.utilityService.displayErrorSnackbar(err);
			}
		});
	}
}
