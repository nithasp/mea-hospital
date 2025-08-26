import { EMPTY, forkJoin, Observable, tap } from "rxjs";
import { finalize } from "rxjs/operators";

import { NgIf } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, signal, SimpleChanges, ViewChild, WritableSignal } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { NoteAlertDrawerCardComponent } from "@shared/components/feature/patient-drawer/note-alert-form/note-alert-drawer-card/note-alert-drawer-card.component";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { NotePriority } from "@shared/enums/priority.enum";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { HistoryLogDrawer, NoteAlertDrawerData } from "@shared/models/computed-classes/NoteAlertDrawerData";
import { validatorFnType } from "@shared/models/computed-types/types";
import { NoteAlertForm, NoteAlertFormDataModel } from "@shared/models/forms/note-alert.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { INoteDepartment, INoteNurseStation } from "@shared/models/interfaces/http/INoteAlert";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { NoteAlertPayload } from "@shared/models/payload/note-alert-item.payload";
import { NoteAlertViewModel, setColorAndPrefix } from "@shared/models/view/note-alert.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	standalone: true,
	selector: "app-note-alert-form",
	templateUrl: "./note-alert-form.component.html",
	imports: [
		ButtonComponent,
		FormActionWrapperComponent,
		IconComponent,
		InputCheckboxComponent,
		InputDateRangeComponent,
		InputTextareaComponent,
		MasterSelectComponent,
		NgIf,
		NoteAlertDrawerCardComponent,
		SearchShortcutComponent,
		SelectComponent,
		TranslocoModule
	],
	styleUrls: ["./note-alert-form.component.scss"],
	providers: [
		DepartmentWrapperService,
		DepartmentHttpService,
		HospitalHttpService,
		ClinicHttpService,
		NurseStationWrapperService,
		NurseStationHttpService,
		{ provide: TRANSLOCO_SCOPE, useValue: "shared" }
	]
})
export class NoteAlertFormComponent extends BaseComponent implements OnInit, OnChanges {
	@ViewChild("inputDateRangeComponent") inputDateRangeComponent: InputDateRangeComponent;
	@Input() showAddMoreOption = true;
	@Input() isEditMode = false;
	@Input() addedNoteAlert: NoteAlertFormDataModel[] | undefined = [];
	@Input() data: NoteAlertDrawerData | HistoryLogDrawer | null = null;
	@Output() closeNoteActionDrawerClick = new EventEmitter<void>();
	@Output() saveAlertClick = new EventEmitter<void>();
	shortcutEnum = ShortcutEnum;
	noteAlertForm: FormGroup<NoteAlertForm>;
	patientData: PatientViewModel;
	allInstitution: Array<AutoCompleteOption<IClinic>> = [];
	allDepartment: Array<AutoCompleteOption<IDepartment>> = [];
	allStations: Array<AutoCompleteOption<INurseStation>> = [];

	isResetDepartment = false;
	isChipDataToggleIns: WritableSignal<boolean> = signal(false);
	isChipDataToggleDept: WritableSignal<boolean> = signal(false);
	isChipDataToggleStation: WritableSignal<boolean> = signal(false);
	isResetInstitution = false;
	isResetNursingStation = false;
	isEdit = false;
	isEditDept = false;
	isEditStation = false;
	departmentFlag = false;
	chipData: Array<AutoCompleteOption<any>>;

	setAllDepartment = false;
	setAllStations = false;
	setAllInstitution = false;

	institutePayload: IDeletableEntity<string, string> = { items: [], deletedItems: [] };
	deptPayload: IDeletableEntity<INoteDepartment, string> = { items: [], deletedItems: [] };
	nurseStationPayload: IDeletableEntity<INoteNurseStation, string> = { items: [], deletedItems: [] };

	httpInstitutionId: string[] = [];
	httpDeptId: string[] = [];
	httpNursingId: string[] = [];
	patientId: string;
	stationType: number;
	facilityResourceType: number;

	editIndex = -1;
	isSaving = false;

	noteAlerts: NoteAlertViewModel[] = [];
	locallyAddedAlertNotes: NoteAlertFormDataModel[] = [];
	locallyDeletedAlertNotes: string[] = [];

	notePriorityEnum = NotePriority;
	masterDataEnum = MasterDataEnum;

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private translocoService: TranslocoService,
		private noteAlertWrapperService: NoteAlertWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private utilityService: UtilityService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private masterDataService: MasterDataService
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["data"]) {
			this.data = changes["data"].currentValue;
		}
	}

	ngOnInit() {
		this.initializeForms();
		this.getFacilityStationTypeEnum();
	}

	initializeForms() {
		this.noteAlertForm = this.fb.group(new NoteAlertForm());
	}

	onAddNewNoteClick(patientData: NoteAlertDrawerData) {
		this.editIndex = -1;
		this.data = patientData;
		this.locallyAddedAlertNotes = [];
		this.locallyDeletedAlertNotes = [];
		this.patientData = patientData.personDetail as PatientViewModel;
		this.initializeForms();
		this.httpInstitutionId = [];
		this.httpDeptId = [];
		this.httpNursingId = [];
		this.toggleResetFlag();
		if (this.noteAlertForm.controls.sendToAllInstitutions.value) {
			this.onCompanyWideChange(true);
		}
	}

	onEditNote(data: { noteAlertViewModel: NoteAlertViewModel; patientId: string; index: number }) {
		this.locallyAddedAlertNotes = [];
		this.editIndex = data.index;
		this.patientId = data.patientId;
		this.noteAlertForm.patchValue(NoteAlertFormDataModel.mapFromViewModel(data.noteAlertViewModel));
		if (this.noteAlertForm.controls.sendToAllInstitutions.value)
			this.onCompanyWideChange(this.noteAlertForm.controls.sendToAllInstitutions.value);
		this.httpInstitutionId = this.noteAlertForm.controls.instituteId.value as string[];
		this.httpDeptId = this.noteAlertForm.controls.departmentId.value as string[];
		this.httpNursingId = this.noteAlertForm.controls.nursingStation.value as string[];
		this.patchValues();
		if (!this.noteAlertForm.controls.sendToAllInstitutions.value) {
			this.isEdit = !this.isEdit;
			this.isEditDept = !this.isEditDept;
			this.isEditStation = !this.isEditStation;
		}
		this.formService.setInitialFormValue(this.noteAlertForm.value);
	}

	onDeleteNote(data: { noteAlertViewModel: NoteAlertViewModel; index: number }) {
		this.noteAlertWrapperService
			.deleteNoteAlert(data.noteAlertViewModel.idUlid)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.utilityService.showSnackBarCloseLabel(this.translocoService.translate("Note deleted successfully"));
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getFacilityStationTypeEnum() {
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.facilityResourceType = response[0].items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	departmentList = (pageConfig: ICommonFilters) => {
		if (!this.noteAlertForm.controls.instituteId.value?.length) {
			this.allDepartment = [];
			this.isChipDataToggleDept.set(!this.isChipDataToggleDept());
			return EMPTY;
		}
		const departmentId = this.noteAlertForm.controls.departmentId.value;
		pageConfig.q.selectedIdOnTop = departmentId ? departmentId : [];
		pageConfig.q.filters = { parentMsoIdUlids: [] };
		pageConfig.q.searches = { ...pageConfig.q.searches };

		return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig).pipe(
			tap(response => {
				if (this.noteAlertForm.controls.instituteId.value?.length) {
					this.allDepartment = response;
				}
				if (this.allDepartment.length === 1) {
					this.noteAlertForm.controls.departmentId.setValue([]);
					this.isChipDataToggleDept.set(!this.isChipDataToggleDept());
					this.isEditStation = !this.isEditStation;
				}
				if (this.setAllDepartment) {
					this.noteAlertForm.controls.departmentId.setValue([]);
					this.isChipDataToggleDept.set(!this.isChipDataToggleDept());
					this.isEditStation = !this.isEditStation;
					this.setAllStations = true;
					this.setAllDepartment = false;
				}
				if (this.noteAlertForm.controls.sendToAllInstitutions.value) {
					this.getPayload(this.deptPayload, this.allDepartment, this.httpDeptId, "department");
				} else {
					this.deptPayload.items = [];
					this.deptPayload.deletedItems = this.httpDeptId;
				}
			})
		);
	};

	patchValues() {
		this.noteAlertForm.controls.instituteId.setValue(this.httpInstitutionId);
		this.noteAlertForm.controls.departmentId.setValue(this.httpDeptId);
		this.noteAlertForm.controls.nursingStation.setValue(this.httpNursingId);
	}

	drawerClosedHandler() {
		this.noteAlerts = [];
		this.data = null;
		this.editIndex = -1;
	}

	getPayload(
		arr: IDeletableEntity<string | INoteDepartment | INoteNurseStation, string>,
		data: Array<AutoCompleteOption<any>>,
		existingValues: string[] = [],
		type: string
	) {
		arr.items = [];
		arr.deletedItems = [];
		data.forEach(item => {
			if (!existingValues || !existingValues.length || !existingValues.includes(item.id as string)) {
				if (type === "institution") {
					arr.items.push(item.id as string);
				} else if (type === "department") {
					arr.items.push({
						msoIdUlid: (item.data as IDepartment).parentMsoIdUlid as string,
						msoDeptIdUlid: (item.data as IDepartment).idUlid as string
					});
				} else if (type === "nurseStation") {
					arr.items.push({
						msoIdUlid: (item.data as INurseStation).msoIdUlid,
						msoDeptIdUlid: (item.data as INurseStation).msoDeptIdUlid,
						msoNurseStationIdUlid: (item.data as INurseStation).idUlid
					});
				}
			}
		});
		arr.deletedItems = existingValues.filter(j => !data.map(i => i.id).includes(j));
	}

	institutesDropdown = (pageConfig: ICommonFilters) => {
		const instituteId = this.noteAlertForm.controls.instituteId.value;
		pageConfig.q.selectedIdOnTop = instituteId ? instituteId : [];
		return this.companyWrapperService.getAllInstitutionForAutoComplete(pageConfig).pipe(
			tap(response => {
				if (!response.length) {
					return;
				}
				this.allInstitution = response;
				if (this.noteAlertForm.controls.sendToAllInstitutions.value || this.setAllInstitution) {
					this.noteAlertForm.controls.instituteId.setValue(this.allInstitution.map(item => item.id));
          this.isChipDataToggleIns.set(!this.isChipDataToggleIns());
					this.setAllDepartment = true;
					this.isEditDept = !this.isEditDept;
					this.setAllInstitution = false;
				}
				if (this.noteAlertForm.controls.sendToAllInstitutions.value) {
					this.getPayload(this.institutePayload, this.allInstitution, this.httpInstitutionId, "institution");
				} else {
					this.institutePayload.items = [];
					this.institutePayload.deletedItems = this.httpInstitutionId;
				}
			})
		);
	};

	nursingStation = (pageConfig: ICommonFilters, search: string) => {
		const nurseStationId = this.noteAlertForm.controls.nursingStation.value;
		pageConfig.q.selectedIdOnTop = nurseStationId ? nurseStationId : [];
		pageConfig.q.filters = {
			departmentIdUlids: this.noteAlertForm.controls.departmentId.value as string[],
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};
		const deptId = this.noteAlertForm.controls.departmentId.value as string[];
		if (!deptId?.length) {
			this.allStations = [];
      this.isChipDataToggleStation.set(!this.isChipDataToggleStation());
		}
		return this.nurseStationWrapperService.getAllNurseStationForAutoComplete(pageConfig).pipe(
			tap(response => {
				this.allStations = response;
				if (this.allStations.length === 1) {
					this.noteAlertForm.controls.nursingStation.setValue(this.allStations.map(item => item.id));
          this.isChipDataToggleStation.set(!this.isChipDataToggleStation());
				}
				if (this.setAllStations) {
					this.noteAlertForm.controls.nursingStation.setValue(this.allStations.map(item => item.id));
          this.isChipDataToggleStation.set(!this.isChipDataToggleStation());
					this.setAllStations = false;
				}
				this.getPayload(this.nurseStationPayload, this.allStations, this.httpNursingId, "nurseStation");
			})
		);
	};

	onSelectionChange(data: Array<AutoCompleteOption<IMasterData>> | AutoCompleteOption<IMasterData>) {
		if (Array.isArray(data) && data.length) {
			this.noteAlertForm.controls.nursingStationValue.patchValue(data.map(i => i.value) as string[]);
			this.getPayload(this.nurseStationPayload, data, this.httpNursingId, "nurseStation");
			this.noteAlertForm.controls.noteNurseStationObj.setValue(this.nurseStationPayload.items);
			data.map(item1 => {
				const noteNurseStationDeletedId = this.httpNursingId.filter(item => item !== item1.id);
				this.noteAlertForm.controls.noteNurseStationDeletedId.patchValue(noteNurseStationDeletedId);
			});
			this.setCompanyWideValue();
		} else {
			this.nurseStationPayload.items = [];
			this.nurseStationPayload.deletedItems = this.httpNursingId;
			this.noteAlertForm.controls.sendToAllInstitutions.setValue(false);
		}
	}

	onCompanyWideChange(isChecked: boolean) {
		if (!isChecked) {
			this.noteAlertForm.controls.instituteId.setValue(null);
			this.toggleResetFlag();
			this.institutePayload.items = [];
			this.institutePayload.deletedItems = this.httpInstitutionId;
			this.deptPayload.items = [];
			this.deptPayload.deletedItems = this.httpDeptId;
			this.nurseStationPayload.items = [];
			this.nurseStationPayload.deletedItems = this.httpNursingId;
			return;
		}
		if (this.allInstitution.length) {
			this.isEdit = !this.isEdit;
			this.noteAlertForm.controls.instituteId.setValue(this.allInstitution.map(item => item.id));
		}
	}

	//call this when add new note
	toggleResetFlag() {
		this.isResetDepartment = !this.isResetDepartment;
		this.isResetNursingStation = !this.isResetNursingStation;
	}

	setCompanyWideValue() {
		this.noteAlertForm.controls.sendToAllInstitutions.setValue(
			this.noteAlertForm.value.instituteId?.length === this.allInstitution.map(item => item.id).length &&
				this.noteAlertForm.value.departmentId?.length === this.allDepartment.map(item => item.id).length &&
				this.noteAlertForm.value.nursingStation?.length === this.allStations.map(item => item.id).length
		);
	}

	setInstitution(data: Array<AutoCompleteOption<IMasterData>> | AutoCompleteOption<IMasterData>) {
		if (Array.isArray(data) && data.length) {
			this.noteAlertForm.controls.instituteName.patchValue(data.map(i => i.value) as string[]);
			data.map(item1 => {
				const instituteDeleteId = this.httpInstitutionId.filter(item => item !== item1.id);
				this.noteAlertForm.controls.instituteDeleteId.patchValue(instituteDeleteId);
			});
			this.getPayload(this.institutePayload, data, this.httpInstitutionId, "institution");
			this.setCompanyWideValue();
		} else {
			this.institutePayload.items = [];
			this.institutePayload.deletedItems = this.httpInstitutionId;
			this.noteAlertForm.controls.sendToAllInstitutions.setValue(false);
		}
		this.deptPayload.items = [];
		this.deptPayload.deletedItems = this.httpDeptId;
		this.isResetDepartment = !this.isResetDepartment;
		this.isResetNursingStation = !this.isResetNursingStation;
    this.isChipDataToggleStation.set(!this.isChipDataToggleStation());
		this.isEditDept = !this.isEditDept;
	}

	setDepartmentName(data: Array<AutoCompleteOption<IMasterData>> | AutoCompleteOption<IMasterData>) {
		if (Array.isArray(data) && data.length) {
			this.noteAlertForm.controls.departmentName.patchValue(data.map(i => i.value) as string[]);
			this.getPayload(this.deptPayload, data, this.httpDeptId, "department");
			this.noteAlertForm.controls.noteDepartmentObj.setValue(this.deptPayload.items);
			data.map(item1 => {
				const departmentDeletedId = this.httpDeptId.filter(item => item !== item1.id);
				this.noteAlertForm.controls.departmentDeletedId.patchValue(departmentDeletedId);
			});
			this.setCompanyWideValue();
		} else {
			this.deptPayload.items = [];
			this.deptPayload.deletedItems = this.httpDeptId;
			this.noteAlertForm.controls.sendToAllInstitutions.setValue(false);
		}
		this.nurseStationPayload.items = [];
		this.nurseStationPayload.deletedItems = this.httpNursingId;
    this.isChipDataToggleStation.set(!this.isChipDataToggleStation());
		this.isResetNursingStation = !this.isResetNursingStation;
		this.isEditStation = !this.isEditStation;
	}

	saveAlertNote() {
		if (!this.locallyAddedAlertNotes?.length && !this.locallyDeletedAlertNotes?.length) {
			this.closeNoteActionDrawerClick.emit();
			return;
		}
		const newPayload = NoteAlertPayload.mapFromFromModel(
			this.locallyAddedAlertNotes,
			this.locallyDeletedAlertNotes,
			(this.patientData?.idUlid as string) || this.patientId,
			this.data?.appointmentId as string,
			this.data?.visitId as string,
			this.data?.isCheckedInTab as boolean
		);
		this.isSaving = true;
		let obs$: Observable<NoteAlertViewModel>;

		obs$ = this.noteAlertWrapperService.addUpdateNoteAlert(newPayload);

		obs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSaving = false))
			)
			.subscribe({
				next: data => {
					this.utilityService.showSnackBarCloseLabel(this.translocoService.translate("Note saved successfully"));
					if (this.editIndex > -1) {
						this.noteAlerts[this.editIndex] = data;
					} else {
						this.noteAlerts.push(data);
					}
					this.editIndex = -1;
					this.saveAlertClick.emit();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	addNewForm(isEditMode: boolean) {
		this.noteAlertForm.markAllAsTouched();
		this.noteAlertForm.updateValueAndValidity();
		if (this.noteAlertForm.invalid) {
			return;
		}
		const formValue = this.noteAlertForm.value as NoteAlertFormDataModel;

		if (formValue.priorityLabel) {
			const { color, prefix } = setColorAndPrefix(formValue.priorityLabel);
			if (color && prefix) {
				formValue.priorityColor = color;
				formValue.priorityPrefix = prefix;
			}
		}
		if (isEditMode) {
			this.locallyAddedAlertNotes.splice(this.editIndex, 1, formValue);
		} else {
			this.locallyAddedAlertNotes.push(formValue);
		}
		this.resetForm();
		this.toggleResetFlag();
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedAlertNotes[index].idUlid) {
			this.locallyDeletedAlertNotes.push(this.locallyAddedAlertNotes[index].idUlid as string);
		}
		this.locallyAddedAlertNotes.splice(index, 1);
		this.editIndex = -1;
		this.resetForm();
	}

	editClickHandler(data: { index: number | null; data: any }) {
		this.editIndex = data.index as number;
		const formData = data.data as NoteAlertFormDataModel;
		this.noteAlertForm.patchValue(formData);
	}

	onPriorityChange(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		const priorityLabel = data as AutoCompleteOption<any>;
		this.noteAlertForm.controls.priorityLabel.setValue(priorityLabel.value as string);
	}

	validatorConfig: validatorFnType<FormGroup<NoteAlertForm>> = () => ({
		group: this.noteAlertForm,
		fields: [
			"onlyForCurrentAppointment",
			"dateRange",
			"priorityId",
			"nursingStation",
			"departmentId",
			"instituteId",
			"sendToAllInstitutions",
			"note"
		]
	});

	onShortcutNoteClick(note: string) {
		this.noteAlertForm.controls.note.setValue(note);
	}

	onOnlyForCurrentVisit(checked: boolean) {
		this.noteAlertForm.controls.onlyForCurrentAppointment.setValue(checked);
	}

	closeNoteActionDrawer() {
		this.resetForm();
		// this.editIndex = -1;
		// this.isResetInstitution = !this.isResetInstitution;
		// this.isResetDepartment = !this.isResetDepartment;
		// this.isResetNursingStation = !this.isResetNursingStation;
		this.closeNoteActionDrawerClick.emit();
	}

	resetForm() {
		this.editIndex = -1;
		this.inputDateRangeComponent.resetControl();
		this.noteAlertForm.reset();
		// this.closeNoteActionDrawerClick.emit();
	}
}
