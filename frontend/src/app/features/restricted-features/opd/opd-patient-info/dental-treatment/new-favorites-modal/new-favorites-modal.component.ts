import { AfterViewInit, Component, Inject, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import {
	DentalFavoritesTreatmentForm,
	DentalFavoritesTreatmentFormArray,
	DentalToothAndAreaForm,
	DentalToothAndAreaFormModel,
	DentalTreatmentFormModel
} from "@shared/models/forms/dental-treatment.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpServiceItem } from "@shared/models/interfaces/http/ICorpServiceItem";
import { IToothAndArea, IToothSurface } from "@shared/models/interfaces/http/IDentalTreatment";
import { FavoritesDentalTreatmentPayload } from "@shared/models/payload/favorites-dental-treatment.payload";
import { DentalFavoritesViewModal } from "@shared/models/view/dental-favorites.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import {
	IMultiLevelCheckbox,
	IMultiLevelCheckboxOutput
} from "@ui/controls/multilevel-checkbox/model/IMultiLevelCheckbox";
import { MultiLevelCheckboxForm } from "@ui/controls/multilevel-checkbox/model/multi-level-checkbox.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize, forkJoin, of } from "rxjs";

@Component({
	selector: "app-new-favorites-modal",
	templateUrl: "./new-favorites-modal.component.html",
	styleUrls: ["./new-favorites-modal.component.scss"]
})
export class NewFavoritesModalComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading: boolean = false;
	public isTreatmentAdded: boolean = false;
	public columns: ITableColumn<DentalTreatmentFormModel>[] = [];
	public dentalTreatmentForm: FormGroup<DentalFavoritesTreatmentFormArray>;
	public dental_order_status: Array<AutoCompleteOption<any>> = [];
	public procedureItemFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "item_id,item_name_english,search_keyword",
		is_active: 1,
		is_dental: 1
	};
	public organizationID: string;
	public currentPatientVisit: VisitViewModel;
	public isEnumDataLoading: boolean;
	public facilityResourceType: number;
	public stationType: number;
	public toothAndArea: IMultiLevelCheckbox<IToothAndArea, IToothSurface>[] = [];
	public isGetByIdLoading: boolean = false;
	public isSubmitLoading: boolean = false;
	public hasDuplicate: boolean = false;
	public isAlertClosed: boolean = false;
	public showDuplicationInfo: boolean[] = [];
	public duplicateItems: string = "";

	constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: {
			editData: DentalFavoritesViewModal | null;
		},
		private matDialogRef: MatDialogRef<NewFavoritesModalComponent>,
		private opdWrapperService: OpdWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private fb: FormBuilder,
		private sharedWrapperService: SharedWrapperService,
		private translocoService: TranslocoService,
		private masterDataService: MasterDataService,
		private utilityService: UtilityService,
    private patientOrderWrapperService: PatientOrderWrapperService,
    private opdRequestStateService: OPDRequestStateService,
	) {
		super();
	}

	ngOnInit(): void {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if(res) this.currentPatientVisit = res;
      this.dentalTreatmentForm = this.fb.group(new DentalFavoritesTreatmentFormArray());
      this.getDentalTreatments();
      this.getToothAndArea();
    });
		this.getCompanyDetails();
		this.getEnumData();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.getFacilityStationTypeEnum();
		}, TABLE_LOAD_DELAY);
	}

	private getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe()
			.subscribe({
				next: response => {
					this.facilityResourceType = response[0].items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	public getToothAndArea() {
		this.sharedWrapperService
			.getToothAndArea({
				page_no: 1,
				page_size: 50,
				is_active: 1,
				sort_as: "asc",
				sort_on: "tooth.name"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.toothAndArea =
						res?.content?.map(row => ({
							id: row.id,
							value: row.name,
							data: row,
							children: row.area.map(area => ({
								id: area.id,
								value: area.surface_no,
								data: area
							}))
						})) ?? [];
				},
				error: err => {}
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("dental_treatment", {}, "opd"),
				valueFieldPath: null,
				fieldId: "service_id",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("tooth_area", {}, "opd"),
				valueFieldPath: null,
				fieldId: "tooth_and_area"
			},
			{
				columnLabel: this.translocoService.selectTranslate("diagnosis", {}, "opd"),
				valueFieldPath: null,
				fieldId: "diagnosis"
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "delete",
				pinned: "right",
				width: "1rem",
				minWidth: "1rem",
				maxWidth: "1rem"
			}
		];
	}

	private getDentalTreatments() {
		this.initializeForm();
	}

	private initializeForm() {
		if (this.data.editData) {
			this.isGetByIdLoading = true;
			this.isTreatmentAdded = true;
			this.opdWrapperService.getFavoritesForDentalById(this.data.editData.id).subscribe({
				next: response => {
					this.dentalTreatmentForm.patchValue(response);
					this.dentalTreatmentForm.controls.favorite_id.setValue(response.id);
					response.dental_treatment.map(dentalTreatment => {
						const newFg = this.fb.group(new DentalFavoritesTreatmentForm());
						newFg.patchValue(DentalTreatmentFormModel.mapFromViewModel(dentalTreatment));
						dentalTreatment.tooth_and_areas.forEach(toothRow => {
							const toothFG = this.fb.group(new MultiLevelCheckboxForm());
							toothFG.patchValue(DentalToothAndAreaFormModel.mapFromViewModel(toothRow));
							newFg.controls.tooth_and_areas.controls.selected_items.controls.push(toothFG);
						});
						this.dentalTreatmentForm.controls.dental_treatment_list.push(newFg);
					});
				},
				complete: () => (this.isGetByIdLoading = false)
			});
		}
	}

	public procedureItemApi = (filters: ICommonFiltersV2 | any) => {
		const updatedFilters = {
			...this.procedureItemFilter
		};

		updatedFilters.page_no = filters.page_no;
		updatedFilters.selected_id = filters.selected_id;
		updatedFilters.search_text = filters.search_text;
		updatedFilters.is_dental = 1;

		return this.patientOrderWrapperService.getAuoCompleteProcedure(filters);
	};

	private getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().subscribe({
			next: (data: any) => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationID = data?.idUlid;
			}
		});
	}

	private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.DENTAL_TREATMENT_STATUS
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.dental_order_status = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	clickedAddNewTreatment() {
		this.isTreatmentAdded = true;
		setTimeout(() => {
			this.addRow();
		}, TABLE_LOAD_DELAY);
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	get rowsData(): FormArray<FormGroup<DentalFavoritesTreatmentForm>> {
		return this.dentalTreatmentForm.controls.dental_treatment_list;
	}

	public onDentalValueSelect(
		selectedValue: AutoCompleteOption<ICorpServiceItem> | AutoCompleteOption<ICorpServiceItem>[],
		index: number
	) {
		if (selectedValue && !Array.isArray(selectedValue)) {
			this.rowsData.at(index).patchValue({
				service_diagnosis:
					selectedValue.data?.diagnosis_obj?.map(
						row => `${row.medical_code_parent_obj.code_name} : ${row.medical_code_child_obj.english_name}`
					) ?? []
			});
		} else {
			this.rowsData.at(index).reset();
		}
	}

	public deleteRow(index: number, orderItemId: number | null = null) {
		if (orderItemId) {
			const rowIndex = this.rowsData.controls.findIndex(row => row.controls.id.value === orderItemId);

			if (rowIndex > -1) {
				this.rowsData.removeAt(index);
			}
		} else {
			this.rowsData.removeAt(index);
		}
	}

	public addRow() {
		this.rowsData.push(this.fb.group(new DentalFavoritesTreatmentForm()));
	}

	public toothAreaChanged(selectedValue: IMultiLevelCheckboxOutput[], index: number) {
		this.rowsData.at(index).controls.tooth_and_areas.controls.selected_items.clear();

    const toothAreaLabel: string[] = [];

		selectedValue.forEach(row => {
			const newFG = this.fb.group(new DentalToothAndAreaForm());
			newFG.patchValue({
				parent_id: row.parent_id as number,
				child_ids: row.child_ids as number[]
			});

      toothAreaLabel.push(`${row.parent_label} : ${row.child_labels?.join(", ")}`);

			this.rowsData.at(index).controls.tooth_and_areas.controls.selected_items.controls.push(newFG);
		});

    this.rowsData.at(index).controls.tooth_area_label.setValue(toothAreaLabel);

		this.checkForDuplicates();
	}

	createNewFavorites() {
		if (this.dentalTreatmentForm.invalid) {
      this.dentalTreatmentForm.markAllAsTouched();
			return;
		}
		this.isSubmitLoading = true;
		const formData = this.dentalTreatmentForm.getRawValue();
		const payload = FavoritesDentalTreatmentPayload.mapFromFormModel(formData as any);
		this.opdWrapperService.createFavoritesForDental(payload).subscribe({
			next: response => {
				const emittingData = {
					backToFavorites: false,
					newFavoritesCreated: true
				};
				const successMessage = this.translocoService.translate(
					"favorite_name_is_added_successfully",
					{ favoriteName: payload.favorite_name },
					"opd"
				);
				this.utilityService.showSnackBarCloseLabel(successMessage);
				this.matDialogRef.close(emittingData);
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
			complete: () => (this.isSubmitLoading = false)
		});
	}

	public backToFavoritesClicked() {
		const emittingData = {
			backToFavorites: true,
			newFavoritesCreated: false
		};
		this.matDialogRef.close(emittingData);
	}

	get getSubmitIsDisabled(): boolean {
		const dentalItemLength = this.dentalTreatmentForm.value.dental_treatment_list?.length ?? 0;
		return Boolean(this.dentalTreatmentForm.valid && dentalItemLength > 0);
	}

	public checkForDuplicates() {
		const duplicates: any[] = [];

		this.formValues.forEach((item, index) => {
			const currentServiceId = item.service_id;

			item.tooth_and_areas.selected_items.forEach(selectedItem => {
				const currentParentId = selectedItem.parent_id;
				const currentChildIds = selectedItem.child_ids ?? [];

				for (let i = index + 1; i < this.formValues.length; i++) {
					const comparedItem = this.formValues[i];

					if (
						comparedItem.service_id === currentServiceId &&
						comparedItem.tooth_and_areas.selected_items.some(
							comparedSelectedItem => comparedSelectedItem.parent_id === currentParentId
						)
					) {
						for (let childId of currentChildIds) {
							if (
								comparedItem.tooth_and_areas.selected_items.some(comparedSelectedItem =>
									comparedSelectedItem?.child_ids?.includes(childId)
								)
							) {
								this.showDuplicationInfo[i] = true;

								duplicates.push(comparedItem);
								break;
							} else {
								this.showDuplicationInfo[i] = false;
							}
						}
					}
				}
			});
		});

		if (duplicates.length) {
			this.hasDuplicate = true;
			const duplicateServices = duplicates.map(row => row.service_name);
			this.duplicateItems = [...new Set(duplicateServices)].join(", ");
		} else {
			this.hasDuplicate = false;
			this.showDuplicationInfo = [];
		}
	}
}
