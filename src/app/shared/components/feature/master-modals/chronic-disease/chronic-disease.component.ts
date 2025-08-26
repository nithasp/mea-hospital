import { Component, Inject, OnInit } from "@angular/core";
import { NgForOf, NgIf } from "@angular/common";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { FormBuilder, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import {
	ChronicDiseaseMasterForm,
	ChronicDiseaseMasterFormModel
} from "@shared/models/forms/chronic-disease-master.form";
import { ChronicDiseaseMasterViewModel } from "@shared/models/view/chronic-disease-master.view";
import { IChronicDiseaseMaster } from "@shared/models/interfaces/http/IChronicDiseaseMaster";
import { ChronicDiseaseMasterPayload } from "@shared/models/payload/chronic-disease-master.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { TranslocoModule, TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { ChronicDiseaseWrapperService } from "@shared/services/local-services/wrapper/chronic-disease-wrapper.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { finalize } from "rxjs";
import { chronicDiseaseDataPayload } from "@shared/models/payload/patient-chronic-disease.payload";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { flatMap } from "lodash";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	standalone: true,
	selector: "app-chronic-disease-modal",
	templateUrl: "./chronic-disease.component.html",
	styleUrls: ["./chronic-disease.component.scss"],
	imports: [
		NgIf,
		NgForOf,
		TranslocoModule,
		DialogComponent,
		ButtonComponent,
		IconComponent,
		BlockEmptyComponent,
		InputTextComponent,
		InputSlideToggleComponent,
		ScrollDirective
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "masterModal" }]
})
export class ChronicDiseaseComponent extends BaseComponent implements OnInit {
	public scrollEnum = ScrollTypeEnum;
	public isEdit: boolean = false;
	public chronicDiseaseFormGroup: FormGroup<ChronicDiseaseMasterForm>;
	public individualChronicDisease: ChronicDiseaseMasterViewModel;
	public initialFormValue: ChronicDiseaseMasterViewModel = {
		id: null,
		english_name: "",
		regional_name: "11",
		is_active: 1
	};

	public filters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15
	};
	public totalChronicPage: number;
	public pageView: "list" | "form" = "list";
	public isLoading: boolean = false;
	public chronicDiseases: IChronicDiseaseMaster[] = [];
	public isValueUpdated = false;
	public totalChronicCount: number = 0;
	public totalChronicDisease: number = 0;
	public actionTypeResponses: any;
	constructor(
		private matDialogRef: MatDialogRef<ChronicDiseaseComponent>,
		private fb: FormBuilder,
		private chronicDiseaseWrapperService: ChronicDiseaseWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: { viewData: ChronicDiseaseMasterViewModel }
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getChronicDisease();
		this.scrollListener(ScrollTypeEnum.PATIENT_JOURNEY, this.totalChronicCount, 15, () => {
			if (this.totalChronicPage > this.filters.page_no) {
				this.filters.page_no++;
				this.getChronicDisease();
			}
		});
	}

	public getChronicDisease() {
		this.isLoading = true;
		this.chronicDiseaseWrapperService
			.getChronicDiseaseList(this.filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalChronicPage = response.total_pages ?? 0;
					this.totalChronicDisease = response.total_elements ?? 0;
					if (response.content) {
						this.chronicDiseases.push(...response.content);
					}
				},
				complete: () => (this.isLoading = false)
			});
	}

	public initializeForm() {
		this.chronicDiseaseFormGroup = this.fb.group<ChronicDiseaseMasterForm>(new ChronicDiseaseMasterForm());
		if (this.individualChronicDisease) {
			this.chronicDiseaseFormGroup.patchValue(
				ChronicDiseaseMasterFormModel.mapFromViewModel(this.individualChronicDisease)
			);
		} else {
			this.chronicDiseaseFormGroup.patchValue(ChronicDiseaseMasterFormModel.mapFromViewModel(this.initialFormValue));
		}
		this.formService.setInitialFormValue(this.chronicDiseaseFormGroup.value);
	}

	public submitChronicDisease(type: string) {
		this.chronicDiseaseFormGroup.markAllAsTouched();
		if (
			this.chronicDiseaseFormGroup.invalid ||
			(this.data && this.formService.compareValues(this.chronicDiseaseFormGroup.value))
		) {
			return;
		}
		this.chronicDiseaseFormGroup.patchValue({ regional_name: this.chronicDiseaseFormGroup.get("english_name")?.value });
		const payload = ChronicDiseaseMasterPayload.mapFromFormModel(
			this.chronicDiseaseFormGroup.value as ChronicDiseaseMasterFormModel
		);

		this.isLoading = true;
		this.isValueUpdated = true;
		if (this.isEdit) {
			this.editChronicDisease(payload as ChronicDiseaseMasterFormModel, type);
		} else {
			this.addChronicDisease(payload as ChronicDiseaseMasterFormModel, type);
		}
	}

	public setFormData(data: IChronicDiseaseMaster, edit: boolean) {
		this.isEdit = edit;
		this.individualChronicDisease = data;
		this.toggleView("form", edit);
	}

	public toggleView(page: "list" | "form", edit: boolean) {
		this.isEdit = edit;
		if (page === "form") {
			this.initializeForm();
		} else {
			this.individualChronicDisease = this.initialFormValue;
		}
		this.pageView = page;
	}

	public onClose(chronic: IChronicDiseaseMaster | null = null) {
		this.chronicDiseaseWrapperService.dataStateHelper.next({
			valueUpdated: this.isValueUpdated,
			selectedChronicDisease: chronic,
			actionTypeResponse: this.actionTypeResponses
		});
		this.matDialogRef.close(false);
	}

	private editChronicDisease(payload: ChronicDiseaseMasterFormModel, type: string) {
		this.chronicDiseaseWrapperService.updateChronicDisease(payload.id || 0, payload).subscribe({
			next: response => {
				const successMessage = this.translocoService.translate(
					"chronic_disease_updated_successfully",
					{},
					"masterModal"
				);

				this.utilityService.showSnackBarCloseLabel(successMessage);

				if (type === "save") {
					this.toggleView("list", this.isEdit);
					this.resetPagination();
					this.chronicDiseases = [];
					this.getChronicDisease();
					// this.onClose(response)
					this.actionTypeResponses = { ...response, actionType: type };
				} else {
					setTimeout(() => {
						this.onClose(response);
					}, 2000);
				}
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
			complete: () => (this.isLoading = false)
		});
	}

	private addChronicDisease(payload: ChronicDiseaseMasterFormModel, type: string) {
		this.chronicDiseaseWrapperService.addChronicDisease(payload).subscribe({
			next: response => {
				const successMessage = this.translocoService.translate("chronic_disease_added_successfully", {}, "masterModal");

				this.utilityService.showSnackBarCloseLabel(successMessage);

				if (type === "save") {
					this.toggleView("list", this.isEdit);
					this.resetPagination();
					this.chronicDiseases = [];
					this.getChronicDisease();
					this.actionTypeResponses = { ...response, actionType: type };
				} else {
					setTimeout(() => {
						this.onClose(response);
					}, 2000);
				}
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
			complete: () => (this.isLoading = false)
		});
	}

	private resetPagination() {
		this.filters = {
			page_no: 1,
			page_size: 15
		};
	}
}
