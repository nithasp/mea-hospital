import { finalize } from "rxjs";
import { cloneDeep } from "lodash";

import { CommonModule } from "@angular/common";
import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	Output,
	ViewChild
} from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	IOpdDoctorAdmitRequestForm,
	OpdDoctorAdmitRequestForm
} from "@shared/models/forms/opd-doctor-admit-request.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { IOpdDoctorAdmitRequestView } from "@shared/models/view/opd-doctor-admit-request.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TranslateDataPipe } from '@shared/pipes/translate-data.pipe';

import { IAdmitRequestCreateEdit } from "../shared/models/interfaces";

import { ADMIT_REQUEST_CREATE_EDIT_TOKEN } from "./admit-request-create-edit.token";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-admit-request-create-edit",
	templateUrl: "./admit-request-create-edit.component.html",
	styleUrls: ["./admit-request-create-edit.component.scss"],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		ReactiveFormsModule,
		SelectComponent,
		TranslocoModule,
		CardComponent,
		BlockInfoComponent,
		InputDateComponent,
		InputTimeComponent,
		InputRadioComponent,
		InputTextareaComponent,
		CascadeSelectComponent,
		TextBadgeComponent,
		ButtonComponent,
		IconComponent,
		ChipSetComponent,
		IsEmptyPipe,
    TranslateDataPipe
	],
	providers: [
		{
			provide: ADMIT_REQUEST_CREATE_EDIT_TOKEN,
			useExisting: AdmitRequestCreateEditComponent
		},
		WardSetupHttpService,
		WardSetupWrapperService
	]
})
export class AdmitRequestCreateEditComponent extends BaseComponent
	implements IAdmitRequestCreateEdit<FormGroup<IOpdDoctorAdmitRequestForm>["value"]>
{
	@Input() set initialData(value: FormGroup<OpdDoctorAdmitRequestForm>["value"] | IOpdDoctorAdmitRequestView) {
		if ((value as IOpdDoctorAdmitRequestView).createdByName) {
			this.admitRequestCreateEditForm = this._fb.group<IOpdDoctorAdmitRequestForm>(
				OpdDoctorAdmitRequestForm.mapFromViewModel(value as IOpdDoctorAdmitRequestView)
			);

			this._loadDataAllSelects();
		} else if ((value as FormGroup<OpdDoctorAdmitRequestForm>["value"]).departmentUuid) {
			this.admitRequestCreateEditForm.patchValue(value as FormGroup<OpdDoctorAdmitRequestForm>["value"]);

			this._loadDataAllSelects();
		} else {
			this.admitRequestCreateEditForm = this._fb.group<IOpdDoctorAdmitRequestForm>(new OpdDoctorAdmitRequestForm());
		}

		setTimeout(() => {
			// this.currentVisitData = this._opdWrapperService.getCurrentVisit();
			// if(this.currentVisitData){
			//   this.admitRequestCreateEditForm.controls.departmentUuid.setValue(this.currentVisitData.deptIdUlid);
			//   this.admitRequestCreateEditForm.controls.departmentName.setValue(this.currentVisitData.deptName);
			// }

			if (!this.admitRequestCreateEditForm.controls.priorityType.value) {
				const urgentDataChecked = (this._urgentRadio.data as IRadio[])[0];

				this.admitRequestCreateEditForm.controls.priorityType.setValue(urgentDataChecked.value);
				this.admitRequestCreateEditForm.controls.priorityTypeName.setValue(urgentDataChecked.label ?? "");
			}

			this._getExaminationNote();
			this._updateSelectMultipleChipSelection();
		}, 0);
	}
	@Input({ required: true }) facilityResourceType: number | undefined;
	@Input({ required: true }) stationType: number | undefined;
	@Input({ required: true }) organizationId: string;
	@Input({ required: true }) urgentData: IRadio[];
	@Output() onAddClick: EventEmitter<FormGroup<IOpdDoctorAdmitRequestForm>["value"]> = new EventEmitter();
	@Output() onUpdateClick: EventEmitter<FormGroup<IOpdDoctorAdmitRequestForm>["value"]> = new EventEmitter();
	@Output() onCancelClick: EventEmitter<IOpdDoctorAdmitRequestView> = new EventEmitter();

	@ViewChild("nurseStation") private _nurseStation: SelectComponent;
	@ViewChild("doctorSelect") private _doctorSelect: SelectComponent;
	@ViewChild("preferredWard") private _preferredWard: SelectComponent;
	@ViewChild("preferredRoomType") private _preferredRoomType: SelectComponent;
	@ViewChild("urgentRadio") private _urgentRadio: InputRadioComponent;
	@ViewChild(CascadeSelectComponent) private _cascadeSelectComponent: CascadeSelectComponent;

	public currentVisitData: VisitViewModel;

	protected departmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.admitRequestCreateEditForm.value.departmentUuid
			? [this.admitRequestCreateEditForm.value.departmentUuid]
			: undefined;

		pageConfig.q.filters = { department: search };

		return this._opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};
	protected nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.admitRequestCreateEditForm.value.nurseStationUuid
			? [this.admitRequestCreateEditForm.value.nurseStationUuid]
			: undefined;

		pageConfig.q.filters = {
			departmentIdUlids: [this.admitRequestCreateEditForm.value.departmentUuid ?? ""],
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};
		return this._opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.admitRequestCreateEditForm.value.doctorUuid
			? [this.admitRequestCreateEditForm.value.doctorUuid]
			: undefined;

		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = {
			department: this.admitRequestCreateEditForm.value.departmentUuid ?? ""
		};

		return this._opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected wardListApi = (filter: ICommonFiltersV2) => {
		filter.selected_id = this.admitRequestCreateEditForm.value.wards?.toString() ?? undefined;

		return this._wardSetupWrapperService
			.getAllWardForAutoComplete({
				...filter
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};
	// protected roomTypeListApi = (pageConfig: ICommonFilters, search: string) => {
	// 	return this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.ROOM_TYPE }).pipe(
	// 		finalize(() => {
	// 			this._cdr.markForCheck();
	// 		})
	// 	);
	// };
  protected roomTypeListApi = (filter: ICommonFiltersV2) => {
		return this._sharedWrapperService
			.getRoomType({
				...filter,
        is_active: 1
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};
	protected medicalCodeParentFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};
	protected medicalCodeChlidFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};
	public admitRequestCreateEditForm: FormGroup<IOpdDoctorAdmitRequestForm> = this._fb.group<IOpdDoctorAdmitRequestForm>(
		new OpdDoctorAdmitRequestForm()
	);

	protected primaryDoctor: string;
	protected visitId: string;
	intakeDefaultValue: any = [];
	intakeOptionDefaultValue: any = [];

	protected medicalCodeParent = (filter: ICommonFiltersV2) => {
		return this._sharedWrapperService.getAuoCompleteMedicalCodeParentName(filter);
	};
	protected medicalCodeChlid = (filter: ICommonFiltersV2) => {
		filter.search_in = "code_id,english_name,regional_name";

		return this._sharedWrapperService.getAuoCompleteMedicalCodeChildListName(filter);
	};

	constructor(
		private _opdWrapperService: OpdWrapperService,
		private _cdr: ChangeDetectorRef,
		private _fb: FormBuilder,
		private _wardSetupWrapperService: WardSetupWrapperService,
		private _sharedWrapperService: SharedWrapperService,
    private translocoService: TranslocoService,
	) {
		super();
		this.primaryDoctor = _opdWrapperService.getCurrentVisit()?.doctor?.idUlid;
		this.visitId = _opdWrapperService.getCurrentVisit()?.visitIdUlid;
	}

	public _getExaminationNote(): void {
		if(!this.visitId) return;
		this._opdWrapperService
			.getExaminationNote(this.visitId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response.diagnosis) {
						const complications = response.diagnosis;

						if (complications.length > 0) {
							complications.map((item: any) => {
								this.intakeDefaultValue = item.medical_parent_code_id;
								this.intakeOptionDefaultValue.push(+item.medical_code_id);
							});

							this.admitRequestCreateEditForm.controls.principalDiagnosisParent.setValue(this.intakeDefaultValue);
							this.admitRequestCreateEditForm.controls.principalDiagnosisChild.setValue(this.intakeOptionDefaultValue);
						}
					}
				}
			});
	}

	getFormValue(): Partial<{
		id: number | null;
		departmentUuid: string | null;
		departmentName: string | null;
		nurseStationUuid: string | null;
		nurseStationName: string | null;
		doctorUuid: string | null;
		doctorName: string | null;
		wards: number[] | null;
		wardNames: string[] | null;
		roomType: number[] | null;
		admitDate: string | null;
		admitTime: string | null;
		priorityType: number | null;
		priorityTypeName: string | null;
		principalDiagnosisParent: number | null;
		principalDiagnosisChild: number[] | null;
		principalDiagnosisNames: string[] | null;
		admissionNote: string | null;
		data: IOpdDoctorAdmitRequestView | null;
	}> {
		return this.admitRequestCreateEditForm.value;
	}

	protected departmentSelectedChanges(data?: AutoCompleteOption<IDepartment>): void {
		this.admitRequestCreateEditForm.controls.departmentName.setValue(data?.value as string);
		this.admitRequestCreateEditForm.controls.nurseStationName.reset();
		this.admitRequestCreateEditForm.controls.nurseStationUuid.reset();
		this.admitRequestCreateEditForm.controls.doctorName.reset();
		this.admitRequestCreateEditForm.controls.doctorUuid.reset();

		this._nurseStation.loadDataFromServer();
		this._doctorSelect.loadDataFromServer();
	}

	protected onDepartmentInitialValueSet(data?: AutoCompleteOption<IDepartment>): void {
		this.admitRequestCreateEditForm.controls.departmentName.setValue(data?.value as string);
	}

	protected nurseStationSelectedChanges(data?: AutoCompleteOption<INurseStation>): void {
		this.admitRequestCreateEditForm.controls.nurseStationName.setValue(data?.value as string);
		this.admitRequestCreateEditForm.controls.doctorName.reset();
		this.admitRequestCreateEditForm.controls.doctorUuid.reset();
	}

	protected onNurseStationInitialValueSet(data?: AutoCompleteOption<INurseStation>): void {
		this.admitRequestCreateEditForm.controls.nurseStationName.setValue(data?.value as string);
	}

	protected doctorSelectedChanges(data?: AutoCompleteOption<IDoctorInfo>): void {
		this.admitRequestCreateEditForm.controls.doctorName.setValue(data?.value as string);
	}

	protected onDoctorInitialValueSet(data?: AutoCompleteOption<IDoctorInfo>): void {
		this.admitRequestCreateEditForm.controls.doctorName.setValue(data?.value as string);
	}

	protected priorityTypeChanges(id: string): void {
		const urgentDataChecked = (this._urgentRadio.data as IRadio[]).find(element => element.value === id);

		this.admitRequestCreateEditForm.controls.priorityTypeName.setValue(urgentDataChecked?.label ?? "");
	}

	protected wardsChanges(data: AutoCompleteOption<any>): void {
		this.admitRequestCreateEditForm.controls.wardNames.setValue(
			(data as any as AutoCompleteOption<string>[])?.length
				? (data as any as AutoCompleteOption<string>[])!.map(element => element.value as string)
				: []
		);
	}

	protected roomTypesChanges(data: AutoCompleteOption<any>): void {
		this.admitRequestCreateEditForm.controls.roomTypeNames.setValue(
			(data as any as AutoCompleteOption<string>[])?.length
				? (data as any as AutoCompleteOption<string>[])!.map(element => element.value as string)
				: []
		);
	}

	protected principalDiagnosisSelectionChanged(event: {
		id: { parent: number; child: number[] };
		value: { parent: string | number | boolean; child: string | number | string[] | boolean[] };
		data: { parent: any; child: any[] };
	}): void {
		this.admitRequestCreateEditForm.controls.principalDiagnosisNames.setValue(
			(event.value.child as string[]).map(element => {
				return `${event.value.parent} : ${event?.data?.child[0]?.code_id ?? ''} - ${element}`;
			})
		);
	}

	protected onAdd(): void {
		this.admitRequestCreateEditForm.markAllAsTouched();

		if (this.admitRequestCreateEditForm.invalid) {
			return;
		}

		this.onAddClick.emit(this.admitRequestCreateEditForm.value);
	}

	protected onUpdate(): void {
		this.admitRequestCreateEditForm.markAllAsTouched();

		if (this.admitRequestCreateEditForm.invalid) {
			return;
		}

		this.onUpdateClick.emit(this.admitRequestCreateEditForm.value);
	}

	protected formatKeywordData(data: any) {
		return data.map((row: any) => ({ id: row.id, value: `${row?.data?.code_id} - ${row.value} - ${row.thaiValue}` })) ?? [];
	}

	protected onCancelUpdate(): void {
		this.onCancelClick.emit(this.getFormValue().data!);
	}

	private _loadDataAllSelects(): void {
		this._nurseStation?.loadDataFromServer();
		this._doctorSelect?.loadDataFromServer();
	}

	private _updateSelectMultipleChipSelection(): void {
		this._preferredWard.chipData = [];
		this._preferredWard.displayedOptions.filter(item => {
			if (this.getFormValue().wards?.includes(item.id)) {
				this._preferredWard.chipData.push(item);
			}
		});

		this._preferredRoomType.chipData = [];
		this._preferredRoomType.displayedOptions.filter(item => {
			if (this.getFormValue().roomType?.includes(item.id)) {
				this._preferredRoomType.chipData.push(item);
			}
		});

		this._cascadeSelectComponent.selectedParent = undefined;
		this._cascadeSelectComponent["defaultParentValue"] = undefined;
		if (this.getFormValue().principalDiagnosisParent) {
			this._cascadeSelectComponent["defaultParentValue"] = cloneDeep(this.getFormValue().principalDiagnosisParent);
			this._cascadeSelectComponent.getParent();
		}
	}
}
