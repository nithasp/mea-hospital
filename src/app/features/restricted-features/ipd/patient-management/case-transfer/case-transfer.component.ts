import { catchError } from "rxjs/operators";

import { Component, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IPDCaseTransferFilter } from "@shared/models/interfaces/filters/IPDCaseTransferFilter";
import { IIPDCaseTransfer } from "@shared/models/interfaces/http/IIPDCaseTransfer";
import { IpdCaseTransferViewModel } from "@shared/models/view/ipd-case-transfer.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { IpdWrapperService } from "@shared/services/local-services/wrapper/ipd-wrapper.service.";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { ViewNoteDialogComponent } from "./view-note-dialog/view-note-dialog.component";
import { ActivatedRoute } from "@angular/router";

@Component({
	selector: "app-case-transfer",
	templateUrl: "./case-transfer.component.html",
	styleUrls: ["./case-transfer.component.scss"]
})
export class CaseTransferComponent implements OnInit, OnDestroy {
	@ViewChild("viewNote") viewNote: any;
	@ViewChild("doctor") doctor: SelectComponent;

	public caseTransferForm = new FormGroup({
		doctor: new FormControl(null, { validators: [Validators.required], nonNullable: true }),
		transferDate: new FormControl(new Date()),
		transferReason: new FormControl("", { validators: [Validators.required], nonNullable: true })
	});

	private intervalId: any;
	public columns: ITableColumn<IpdCaseTransferViewModel>[] = [];

	public pageConfig: IPDCaseTransferFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	data = [];
	isSaving = false;
	isLoading = false;
	totalItems = 0;
	pageNumber = 1;
  isViewOnly: boolean = true;

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("transfer_datetime", {}, "ipd"),
				valueFieldPath: ["transfer_datetime"],
				fieldId: "transfer_datetime"
			},
			{
				columnLabel: this.translocoService.selectTranslate("previous_doctor", {}, "ipd"),
				valueFieldPath: ["previous_doctor"],
				fieldId: "previous_doctor"
			},
			{
				columnLabel: this.translocoService.selectTranslate("primary_care_doctor", {}, "ipd"),
				valueFieldPath: ["primary_care_doctor"],
				fieldId: "primary_care_doctor"
			},
			{
				columnLabel: this.translocoService.selectTranslate("department/ward", {}, "ipd"),
				valueFieldPath: ["department_ward"],
				fieldId: "department_ward"
			},
			{
				columnLabel: this.translocoService.selectTranslate("requested_by", {}, "ipd"),
				valueFieldPath: ["requested_by"],
				fieldId: "requested_by"
			},
			{
				columnLabel: this.translocoService.selectTranslate("view_note", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "view_note",
				cellTemplate: this.viewNote
			}
		];
	}

	constructor(
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private ipdWrapperService: IpdWrapperService,
		protected ipdRequestStateService: IPDRequestStateService,
		private translocoService: TranslocoService,
		private dialog: MatDialog,
    private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.setTableConfig();
		this.opdWrapperService.getCompanyDetails();
		this.updateTime();
		this.fetchData();
    this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
	}

	updateTime() {
		this.intervalId = setInterval(() => {
			this.caseTransferForm.patchValue({ transferDate: new Date() });
		}, 1000);
	}

	ngOnDestroy(): void {
		if (this.intervalId) {
			clearInterval(this.intervalId);
		}
	}

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };

		return this.opdWrapperService
			.getAllDoctorListForAutocomplete(this.opdWrapperService.organizationID, pageConfig)
			.pipe();
	};

	fetchData = () => {
		this.isLoading = true;
		this.ipdWrapperService
			.getCaseTransferList({
				...this.pageConfig,
				admission_id: this.ipdRequestStateService.currentIPDAdmission?.id || 0
			})
			.pipe(
				catchError(error => {
					this.utilityService.displayErrorSnackbar(error);
					this.isLoading = false;
					return error;
				})
			)
			.subscribe((response: any) => {
				const department = this.ipdRequestStateService.currentIPDAdmission?.department_name;
				const ward = this.ipdRequestStateService.currentIPDAdmission?.ward[0]?.ward?.ward_name;
				const departmentWard = [department, ward].filter(Boolean).join(" / ");
				this.data = response.content.map((item: IIPDCaseTransfer) =>
					IpdCaseTransferViewModel.mapFromHttpModel(item, departmentWard)
				);
				this.totalItems = response.total_elements;
				this.isLoading = false;
			});
	};

	cancel = () => {
		this.caseTransferForm.reset();
		this.doctor.resetState();
	};

	save = () => {
		this.isSaving = true;
		this.ipdWrapperService
			.createCaseTransfer({
				admission_id: this.ipdRequestStateService.currentIPDAdmission?.id || 0,
				note: this.caseTransferForm.value.transferReason || "",
				target_doctor_uuid: this.caseTransferForm.value.doctor || ""
			})
			.pipe(
				catchError(error => {
					this.isSaving = false;
					const errorMessage = error?.error?.data;
					this.utilityService.displayErrorSnackbarWithMessage(errorMessage);
					return error;
				})
			)
			.subscribe(() => {
				this.caseTransferForm.reset();
				this.isSaving = false;
				this.utilityService.showSnackBarCloseLabel("Case Transfer has been send successfully.");
				this.fetchData();
			});
	};

	viewNoteDetails = (data: any) => {
		this.dialog.open(ViewNoteDialogComponent, {
			data: {
				note: data.view_note
			}
		});
	};
}
