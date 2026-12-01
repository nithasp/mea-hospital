import { debounceTime, distinctUntilChanged, finalize, map, merge, of, skip } from "rxjs";
import moment from "moment-timezone";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Inject, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { MatTooltipModule } from "@angular/material/tooltip";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import {
	DEBOUNCE_TIME,
	DEFAULT_PAGE_SIZE,
	DIALOG_WIDTH,
	MODAL_WIDTH,
	TABLE_LOAD_DELAY,
	TEXT_AREA_MAX_CHARS
} from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import {
	formatDate,
	formatLocalDateTime,
	getCurrentDateTime,
	getCurrentLocalDateTime,
	getCurrentLocalTime
} from "@shared/functions/date.functions";
import { MedicalRecordForm, MedicalRecordFormModel } from "@shared/models/forms/medical-records.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { PatientMedicalRecordPayload } from "@shared/models/payload/patient-medical-record.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { PatientMedicalRecordViewModel } from "@shared/models/view/patient-medical-record.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { IFilterData } from "../../../../features/restricted-features/setting/core/interfaces/compute/IFilter";

import { MedicalRecordDeleteDialogComponent } from "./medical-record-delete-dialog/medical-record-delete-dialog.component";
import { MedicalRecordsViewModalComponent } from "./medical-records-view-modal/medical-records-view-modal.component";
import { FilterComboHelper } from "./medical-records-list-filter-combo.helper";

@Component({
	selector: "app-medical-records",
	templateUrl: "./medical-records.component.html",
	styleUrls: ["./medical-records.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }, FilterComboHelper],
	standalone: true,
	imports: [
		CommonModule,
		ModalComponent,
		ButtonComponent,
		IconComponent,
		TranslocoModule,
		FileUploadV2Component,
		InputRadioComponent,
		InputDateComponent,
		InputTextareaComponent,
		SelectComponent,
		ChipStatusComponent,
		GenericTableModule,
		InputTextComponent,
		MatDialogModule,
		MatMenuModule,
		MatTooltipModule,
		InputTimeComponent,
		FiltersComboComponent,
		PopoverModule,
		NotePopoverComponent
	]
})
export class MedicalRecordsComponent extends BaseComponent implements AfterViewInit, OnInit {
	@ViewChild("pin") pin: TemplateRef<any>;
	@ViewChild("recordTypeTemplate") recordTypeTemplate: TemplateRef<any>;
	@ViewChild("noteTemplate") noteTemplate: TemplateRef<any>;
	@ViewChild("action") action: TemplateRef<any>;

	public recordTypes: IRadio[] = [];
	public isLoading = false;
	public statusEnum = StatusEnum;
	columns: ITableColumn<PatientMedicalRecordViewModel>[] = [];
	public medicalRecordFormGroup: FormGroup<MedicalRecordForm>;
	public filtersComboList: IFiltersComboConfig[] = [];
	public activeFilter: IFiltersComboConfig = {} as any;
	public resetBtnFilter = { value: false };
	public totalItems: number = 0;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public showActiveItems = new FormControl<boolean>(false);
	imageReset: boolean = false;
	uploadDocumentEnum = UploadDocumentEnum;
	public currentPatientVisit: VisitViewModel;
	public organizationId: string;
	public todayDate = getCurrentDateTime();
	public medicalStaffId: any;
	public showDocumentMandatory: boolean = false;
	public currentUser: AppUserViewModel;
	public medicalRecords: PatientMedicalRecordViewModel[] = [];
	searchControl = new FormControl<string | null>(null);
	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public shortcutEnum = ShortcutEnum;
	private currentRoute: string;
	public isViewOnly = false;

	constructor(
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private authenticationService: AuthenticationService,
		private activeRoute: ActivatedRoute,
		private router: Router,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			patientId: string;
			visitId: string;
			organizationId: string;
			isViewOnly: boolean;
			visitType?: string;
		},
		private filterComboHelper: FilterComboHelper,
		private translocoService: TranslocoService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	options: Array<AutoCompleteOption<any>> = [];

	ngOnInit(): void {
		this.medicalRecordFormGroup = this.fb.group(new MedicalRecordForm());
		this.setDefaultPageV2(this.pageConfig);
		this.currentRoute = this.router.routerState.snapshot.url;
		const visitType = this.data.visitType;
		if (visitType === "OPD" || this.currentRoute.includes("doctor-opd") || this.currentRoute.includes("nurse-opd")) {
			this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				console.log("res", res);
				if (res) {
					this.currentPatientVisit = res;
					this.setInitialValue();
				}
			});
		} else if (
			visitType === "IPD" ||
			this.currentRoute.includes("ipd-nurse") ||
			this.currentRoute.includes("ipd-doctor")
		) {
			this.ipdRequestStateService._currentIPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
					this.setInitialValue();
				}
			});
		}

		if (this.currentRoute.includes("patient-review")) {
			merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
				.pipe(this.pickUntil())
				.subscribe(res => {
					if (res) {
						this.currentPatientVisit = res;
						this.setInitialValue();
					}
				});
		}

		this.isViewOnly = this.data.isViewOnly;
	}

	public getCurrentUser() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe({
			next: userData => {
				this.currentUser = userData;
			}
		});
	}

	setInitialValue() {
		this.getCurrentUser();
		this.pageConfig.patient_uuid = this.currentPatientVisit?.patientIdUlid;
		this.getEnumData(EnumTypesApiEnum.MEDICAL_RECORD);
		this.medicalRecordFormGroup.controls.patient_name.setValue(this.currentPatientVisit?.patientFullName);
		this.medicalRecordFormGroup.controls.patient_uuid.setValue(this.currentPatientVisit?.patientIdUlid);

		this.medicalRecordFormGroup.controls.uploaded_date.setValue(getCurrentDateTime());
		this.medicalRecordFormGroup.controls.uploaded_time.setValue(getCurrentLocalTime("HH:mm a"));
		this.medicalRecordFormGroup.controls.uploaded_by_id.setValue(this.currentUser.idUlid);
		this.medicalRecordFormGroup.controls.uploaded_by_name.setValue(this.currentUser.firstName);

		this.getCompanyDetails();
		this.getMedicalStaffType();
		this.handleValueChange();
		this.getAllMedicalRecords();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setComboFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	handleValueChange() {
		this.searchControl.valueChanges
			.pipe(skip(1))
			.pipe(this.pickUntil(), debounceTime(DEBOUNCE_TIME), distinctUntilChanged())
			.subscribe({
				next: response => {
					if (response) {
						this.pageConfig.page_no = 1;
						this.pageConfig.search_in = "record_name";
						this.pageConfig.search_text = response;
					} else {
						delete this.pageConfig.search_in;
						delete this.pageConfig.search_text;
					}
					this.getAllMedicalRecords();
				}
			});
	}

	resetForm() {
		const uploadedByName = this.medicalRecordFormGroup.controls.uploaded_by_name.value;
		this.medicalRecordFormGroup.reset();
		this.imageReset = !this.imageReset;
		this.medicalRecordFormGroup.controls.uploaded_by_name.setValue(uploadedByName);
	}

	getEnumData(enum_type: string) {
		let filters: any = {
			enum_type: enum_type
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.recordTypes = response.map(({ value, id }) => ({ label: value.toString(), value: id }));
					this.medicalRecordFormGroup.controls.record_type.setValue(this.recordTypes[0].value);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data.idUlid;
					this.medicalRecordFormGroup.controls.uploaded_by_organization_id.setValue(this.organizationId);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private getMedicalStaffType() {
		this.staffWrapperService.getStaffType(true, StaffTypeEnum.OTHER_MEDICAL_STAFF).subscribe({
			next: response => {
				if (!response?.idInt) {
					return;
				}
				this.medicalStaffId = response?.idInt;
			},
			complete: () => console.log("MedicalStaffID")
		});
	}

	public uploadedByData: AutoCompleteOption<any>[];
	isDataAvailable: boolean = false;

	getAllMedicalStaff = (pageConfig: ICommonFilters, search: string) => {
		if (!pageConfig.q.filters) {
			pageConfig.q.filters = {};
		}
		pageConfig.q.selectedIdOnTop = [this.currentUser.idUlid];
		pageConfig.q.filters.medicalPartyType = this.medicalStaffId as number;

		return this.staffWrapperService.getAllStaffAutoComplete(this.organizationId as string, pageConfig).pipe(
			this.pickFirstOrUntil(),
			map((data: AutoCompleteOption<any>[]) => {
				this.uploadedByData = data;
				if (!this.isDataAvailable) {
					const details = {
						idUlid: this.currentUser.idUlid,
						firstName: this.currentUser.firstName,
						firstName_th: this.currentUser.firstName_th,
						fullName: this.currentUser.firstName,
						personDetailIdUlid: this.currentUser.personDetailIdUlid
					};

					const extraItem = AutoCompleteOption.mapData(details, ["idUlid"], ["firstName"], ["firstName_th"]);
					this.uploadedByData.unshift(extraItem);
					this.isDataAvailable = true;
				}
				return this.uploadedByData;
			})
		);
	};

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Pin"),
				valueFieldPath: null,
				fieldId: "pinID",
				width: "2%",
				cellTemplate: this.pin
			},
			{
				columnLabel: of("Record ID"),
				valueFieldPath: ["id"],
				fieldId: "recordID",
				width: "7%"
			},
			{
				columnLabel: of("Record Type"),
				valueFieldPath: ["record_type", "name"],
				fieldId: "recordType",
				width: "5%",
				cellTemplate: this.recordTypeTemplate
			},
			{
				columnLabel: of("Record Name"),
				valueFieldPath: ["record_name"],
				fieldId: "recordName",
				width: "12%",
				sortable: true
			},
			{
				columnLabel: of("Create Date"),
				valueFieldPath: ["uploaded_date_time"],
				fieldId: "createAt",
				width: "13%",
				sortable: true
			},
			{
				columnLabel: of("Uploaded by"),
				valueFieldPath: ["uploaded_by_name"],
				fieldId: "uploadedBy",
				width: "10%"
			},
			{
				columnLabel: of("Note"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "12%",
				cellTemplate: this.noteTemplate
			},
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "10%",
				cellTemplate: this.action
			}
		];
	}

	public setComboFilterConfig() {
		this.filtersComboList = [
			this.filterComboHelper.createDateFilter,
			this.filterComboHelper.recordTypeFilter,
			this.filterComboHelper.uploadedByFilter
		];
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.pageConfig.page_no = 1;
		this.getAllMedicalRecords();
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
		this.pageConfig = defaultKeys;
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.filter_date?.selectedItemId == "dateRange") {
			this.pageConfig.create_date = {
				type: "range",
				date_from: filtersData.filter_date?.selectedDateRange
					? formatLocalDateTime(filtersData.filter_date?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.filter_date?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.filter_date?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.create_date;
		}
		if (filtersData.record_type) {
			const checkedIds = filtersData.record_type.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.record_type = checkedIds.join();
			if (checkedIds && checkedIds.length > 1) delete this.pageConfig.record_type;
		} else {
			delete this.pageConfig.record_type;
		}
		if (filtersData.uploaded_by) {
			const checkedIds = filtersData.uploaded_by.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.uploaded_by = checkedIds;
		} else {
			delete this.pageConfig.uploaded_by;
		}
	}

	fileProcessed(data: { id: string; data: any }) {
		if (data.id) {
			let formValue: any = this.medicalRecordFormGroup.controls.addedFiles.value;
			formValue.push(parseInt(data.id));
			this.medicalRecordFormGroup.controls.uploaded_time.setValue(getCurrentLocalDateTime("HH:mm"));
		}
		this.showDocumentMandatory = false;
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.getAllMedicalRecords();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getAllMedicalRecords();
	}

	setUploaderInitialValue(initialData: any) {
		this.medicalRecordFormGroup.controls.uploaded_by_name.setValue(initialData.value);
	}

	onSelectUploader(selectedValue: any) {
		this.medicalRecordFormGroup.controls.uploaded_by_name.setValue(selectedValue.value);
	}

	onUploadDateChange(data: any) {
		let dateFormat = moment(data).format();
		this.medicalRecordFormGroup.controls.uploaded_date.setValue(dateFormat);
	}

	removedDocs(imageId: string) {
		if (!imageId) return;
		let removeId: any = parseInt(imageId);
		this.sharedWrapperService.deleteMedicalDocument(imageId).subscribe({
			next: () => {
				let formValue = Array.isArray(this.medicalRecordFormGroup.controls.addedFiles.value)
					? this.medicalRecordFormGroup.controls.addedFiles.value
					: [];
				const removeIndex = formValue.findIndex(ele => ele === removeId);
				if (removeIndex != -1) {
					formValue = formValue.splice(removeIndex, 0);
				}
				this.medicalRecordFormGroup.controls.addedFiles.setValue(formValue);
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	deleteMedicalRecordsDialog(medicalRecord: PatientMedicalRecordViewModel) {
		this.matDialog
			.open(MedicalRecordDeleteDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					recordId: medicalRecord.id
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) this.getAllMedicalRecords();
				}
			});
	}

	pinMedicalRecord(medicalRecord: PatientMedicalRecordViewModel) {
		let updatePin = medicalRecord.pin === "N" ? "Y" : "N";
		this.opdWrapperService.updatePinMedicalRecord(updatePin, medicalRecord.id).subscribe({
			next: () => {
				const message = this.translocoService.translate("Medical record pin/unpin successfully", {}, "opd");
				this.utilityService.showSnackBarCloseLabel(message);
				this.getAllMedicalRecords();
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	viewMedicalRecordsDialog(medicalRecord: PatientMedicalRecordViewModel) {
		this.matDialog
			.open(MedicalRecordsViewModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					isEdit: false,
					recordId: medicalRecord.id,
					uploadedById: medicalRecord.uploaded_by_id,
					recordTypes: this.recordTypes,
					currentUser: this.currentUser,
					medicalStaffId: this.medicalStaffId,
					organizationId: this.organizationId
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {}
			});
	}

	editMedicalRecordsDialog(medicalRecord: PatientMedicalRecordViewModel) {
		this.matDialog
			.open(MedicalRecordsViewModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					isEdit: true,
					medicalRecordFormGroup: this.medicalRecordFormGroup,
					recordId: medicalRecord.id,
					uploadedById: medicalRecord.uploaded_by_id,
					recordTypes: this.recordTypes,
					currentUser: this.currentUser,
					medicalStaffId: this.medicalStaffId,
					organizationId: this.organizationId
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: isEdited => {
					if (isEdited) this.getAllMedicalRecords();
				}
			});
	}

	onCreateRecord() {
		this.isLoading = true;
		this.medicalRecordFormGroup.markAllAsTouched();
		this.showDocumentMandatory = !this.medicalRecordFormGroup.controls.addedFiles.value?.length;
		if (this.medicalRecordFormGroup.invalid || this.showDocumentMandatory) {
			this.isLoading = false;
			return;
		}

		if (!this.medicalRecordFormGroup.controls.uploaded_by_id.value)
			this.medicalRecordFormGroup.controls.uploaded_by_name.setValue("");
		let selectedDate = this.medicalRecordFormGroup.controls.uploaded_date.value ?? getCurrentDateTime("DD-MM-YYYY");
		let selectedTime = this.medicalRecordFormGroup.controls.uploaded_time.value ?? getCurrentDateTime("HH:mm a");
		let recordUploadDate = formatDate(selectedDate, DAYJS_DATE_FORMAT);
		let recordUploadTime = `${selectedTime.split(" ")[0]}:00`;
		recordUploadTime = recordUploadTime
			.split(":")
			.map((num: any) => num.slice(0, 2).padStart(2, "0"))
			.join(":");

		this.medicalRecordFormGroup.controls.uploaded_date_time.setValue(`${recordUploadDate} ${recordUploadTime}`);
		let formData = PatientMedicalRecordPayload.mapFromFormModel(
			this.medicalRecordFormGroup.getRawValue() as MedicalRecordFormModel
		);

		this.opdWrapperService
			.createMedicalRecord(formData)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Medical record saved successfully", {}, "opd");

					this.resetForm();
					this.setInitialValue();
					this.getAllMedicalRecords();
					this.medicalRecordFormGroup.controls.document_ids.setValue([]);
					this.medicalRecordFormGroup.controls.addedFiles.setValue([]);
					this.utilityService.showSnackBarCloseLabel(message);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getAllMedicalRecords() {
		this.isLoading = true;

		this.opdWrapperService
			.getAllMedicalRecords(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.medicalRecords = res?.content ?? [];
					this.totalItems = res.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
