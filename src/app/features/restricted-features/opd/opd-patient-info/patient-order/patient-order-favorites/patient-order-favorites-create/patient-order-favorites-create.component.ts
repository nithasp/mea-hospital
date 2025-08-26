import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import {
	PatientOrderFavoriteForm,
	PatientOrderFavoriteFormModel
} from "@shared/models/forms/patient-order-favorite.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { PatientOrderFavoritePayload } from "@shared/models/payload/patient-order-favorite.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { finalize } from "rxjs";
import { PatientOrderCreateComponent } from "../../patient-order-create/patient-order-create.component";
import { PatientOrderFavoriteViewModel } from "@shared/models/view/patient-order-favorite.view";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";

@Component({
	selector: "app-patient-order-favorites-create",
	templateUrl: "./patient-order-favorites-create.component.html",
	styleUrls: ["./patient-order-favorites-create.component.scss"]
})
export class PatientOrderFavoritesCreateComponent extends BaseComponent implements OnInit {
	@ViewChild("patientOrderCreateComp") patientOrderCreateComp: PatientOrderCreateComponent;

	public isLoading: boolean = false;
	public isSaving: boolean = false;
	public patientOrderFavoriteForm: FormGroup<PatientOrderFavoriteForm>;
	public favoriteItems: PatientOrderFavoriteViewModel;
	public resetCreateOrder: boolean = false;
	public severityList: IChipSet[] = [];
	public masterTypes: IPageableData<IMasterData>;
	public staffTypes: IMasterData | undefined;
	public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
  public mode: "add" | "edit" = "add";

	constructor(
		private staffWrapperService: StaffWrapperService,
		private masterDataService: MasterDataService,
    private patientOrderWrapperService: PatientOrderWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		public dialogRef: MatDialogRef<PatientOrderFavoritesCreateComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			favoriteId: number | null;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
		this.fetchFavoriteById();
		this.getSeverityList();
		this.getOutlets();
		this.getMasterTypes();
		this.getStaffTypes();
	}

	get isEdit(): boolean {
		return !!this.data.favoriteId;
	}

	get totalOrderCount(): number {
		return (
			this.patientOrderFavoriteForm.controls.radiology.controls.items.length +
				this.patientOrderFavoriteForm.controls.lab.controls.items.length +
				this.patientOrderFavoriteForm.controls.nutrition.controls.items.length +
				this.patientOrderFavoriteForm.controls.procedure.controls.items.length +
				this.patientOrderFavoriteForm.controls.supply.controls.items.length +
				this.patientOrderFavoriteForm.controls.medication.controls.items.length ?? 0
		);
	}

	public fetchFavoriteById() {
		if (!this.data.favoriteId) return;

		this.isLoading = true;

		this.patientOrderWrapperService
			.getPatientOrderFavoriteById(this.data.favoriteId)
			.pipe(
				this.pickFirstOrUntil(),
			)
			.subscribe({
				next: res => {
          this.favoriteItems = res;

          this.patientOrderFavoriteForm = PatientOrderFavoriteFormModel.getMappedForm(this.favoriteItems);

          this.mode = "edit";

					this.setSelectedCatalogs();
				},
				error: err => {
          this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
          this.isLoading = false;
        }
			});
	}

	public goBack(shouldReload: boolean = false) {
		this.dialogRef.close(shouldReload);
	}

	public saveFavoriteOrder() {
    this.removeUnwantedFormValidations();

		if (this.patientOrderFavoriteForm.invalid) {
			this.patientOrderFavoriteForm.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}

    this.isSaving = true;

		const payload = PatientOrderFavoritePayload.mapFromFormModel(
			this.patientOrderFavoriteForm.getRawValue() as PatientOrderFavoriteFormModel
		);

		if (this.isEdit) {
			this.editFavorite(payload);
		} else {
			this.createFavorite(payload);
		}
	}

	private createFavorite(payload: PatientOrderFavoritePayload) {
		this.patientOrderWrapperService
			.savePatientOrderFavorite(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSaving = false))
			)
			.subscribe({
				next: res => {
					this.utilityService.showSnackBar({
						message$: this.translocoService.selectTranslate(
							"added_to_favorite",
							{ name: payload.favorite_name },
							"opd"
						),
						icon: "star-fill",
						status: "danger"
					});

					this.goBack(true);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	private editFavorite(payload: PatientOrderFavoritePayload) {
		this.patientOrderWrapperService
			.editPatientOrderFavorite(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSaving = false))
			)
			.subscribe({
				next: res => {
					this.utilityService.showSnackBar({
						message$: this.translocoService.selectTranslate("favorite_updated", { name: payload.favorite_name }, "opd"),
						icon: "star-fill",
						status: "danger"
					});

					this.goBack(true);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	private initializeForm() {
		this.patientOrderFavoriteForm = this.fb.group(new PatientOrderFavoriteForm());
	}

  private removeUnwantedFormValidations() {
    const formControlGroups = [
      this.patientOrderFavoriteForm.controls.radiology,
      this.patientOrderFavoriteForm.controls.lab,
      this.patientOrderFavoriteForm.controls.procedure,
      this.patientOrderFavoriteForm.controls.supply,
      this.patientOrderFavoriteForm.controls.medication,
      this.patientOrderFavoriteForm.controls.nutrition
    ];

    formControlGroups.forEach((group) => {
      this.clearValidatorsForFormArray(group.controls.items as FormArray<FormGroup>);
    });
  }

  private clearValidatorsForFormArray(formArray: FormArray<FormGroup>) {
    formArray.controls.forEach((item: FormGroup) => {
      const ipdStartDateControl = item.get('ipd_start_date');
      const ipdStartTimeControl = item.get('ipd_start_time');

      if (ipdStartDateControl) {
        ipdStartDateControl.clearValidators();
        ipdStartDateControl.updateValueAndValidity();
      }

      if (ipdStartTimeControl) {
        ipdStartTimeControl.clearValidators();
        ipdStartTimeControl.updateValueAndValidity();
      }
    });
  }

	private getSeverityList() {
		this.sharedWrapperService
			.getSeverityChipSet({
				severity_module: "Radiology"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.severityList = response ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getMasterTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.masterTypes = response;
				}
			});
	}

	private getStaffTypes() {
		this.staffWrapperService
			.getStaffType(true, StaffTypeEnum.NURSE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.staffTypes = response;
				}
			});
	}

	private getOutlets() {
		this.patientOrderWrapperService
			.getOutletAutoCompeleteOptions({
				page_no: 1,
				page_size: 100,
				is_active: 1,
				sort_as: "desc",
				sort_on: "updated_at"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => (this.outletsList = res?.content ?? []),
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private setSelectedCatalogs() {
		if (this.patientOrderCreateComp) {
			this.isLoading = true;
			this.patientOrderCreateComp.catalogChips.forEach(row => {
				if (row.id === "radiology" && this.patientOrderFavoriteForm.controls.radiology.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
				}

				if (row.id === "lab" && this.patientOrderFavoriteForm.controls.lab.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
				}

				if (row.id === "nutrition" && this.patientOrderFavoriteForm.controls.nutrition.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
				}

				if (row.id === "supply" && this.patientOrderFavoriteForm.controls.supply.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
				}

				if (row.id === "procedure_service" && this.patientOrderFavoriteForm.controls.procedure.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
				}

				if (row.id === "medication" && this.patientOrderFavoriteForm.controls.medication.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
				}
			});
			this.isLoading = false;
		}
	}

}
