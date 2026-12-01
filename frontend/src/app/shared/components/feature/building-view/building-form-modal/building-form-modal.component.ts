import { finalize } from "rxjs/operators";

import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BuildingFormComponent } from "@shared/components/feature/building-view/building-form/building-form.component";
import { FloorFormComponent } from "@shared/components/feature/building-view/floor-form/floor-form.component";
import { BuildingEntityEnum } from "@shared/enums/building-entity.enum";
import { BuildingFormModel } from "@shared/models/forms/building.form";
import { BuildingPayload } from "@shared/models/payload/building.payload";
import { BuildingViewModel } from "@shared/models/view/building.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ScrollService } from "@shared/services/global-services/wrapper/scroll.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { FloorWrapperService } from "@shared/services/local-services/wrapper/floor-wrapper.service";

@Component({
	selector: "app-building-form-modal",
	templateUrl: "./building-form-modal.component.html",
	styleUrls: ["./building-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class BuildingFormModalComponent extends BaseComponent implements OnInit {
	@ViewChild(BuildingFormComponent)
	buildingFormComponent?: BuildingFormComponent;
	@ViewChild(FloorFormComponent) floorFormComponent?: FloorFormComponent;

	buildingAdded: Function;
	isLoading = true;
	isSaving = false;
	buildingData?: BuildingViewModel;
	companyDetails: CompanyViewModel;

	constructor(
		private buildingWrapperService: BuildingWrapperService,
		private floorWrapperService: FloorWrapperService,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<BuildingFormModalComponent>,
		private onScrollLoadService: ScrollService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string; // id of hospital / clinic
			selectedBuilding: BuildingViewModel;
			buildingEntity: BuildingEntityEnum;
			entityTitle: string;
		},
		private formService: FormService
	) {
		super();
	}

	get companyName(): string {
		return this.companyDetails?.title || "";
	}

	ngOnInit() {
		this.setCompanyDetails();
		this.loadBuilding();
	}

	loadBuilding() {
		if (!this.data.selectedBuilding) {
			this.isLoading = false;
			return;
		}
		this.isLoading = true;
		this.buildingWrapperService
			.getBuilding(this.data.id, this.data.selectedBuilding.idUlid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.buildingData = response;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	validateAndSaveBuilding() {
		let isFloorAdded = !!this.floorFormComponent?.locallyAddedFloors.length || !!this.buildingData?.floors.length;
		if (this.buildingFormComponent?.buildingFormGroup?.invalid || !isFloorAdded) {
			this.buildingFormComponent?.buildingFormGroup?.markAllAsTouched();
			this.floorFormComponent?.floorFormGroup?.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}
		this.saveBuilding();
	}

	private saveBuilding() {
		if (
			this.data.isEditMode &&
			!(this.floorFormComponent?.locallyAddedFloors.length || this.floorFormComponent?.deletedFloors.length) &&
			this.formService.compareValues(this.buildingFormComponent?.buildingFormGroup.value, this.matDialogRef)
		) {
			return;
		}
		this.isSaving = true;
		const payload = BuildingPayload.mapFromFormModel(
			this.buildingFormComponent?.buildingFormGroup.value as BuildingFormModel
		);
		payload.msoIdUlid = this.data.id;
		if (this.floorFormComponent) {
			payload.mapFloors(this.floorFormComponent.locallyAddedFloors, this.floorFormComponent.deletedFloors);
		}
		this.buildingWrapperService
			.addBuilding(this.data.id, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSaving = false))
			)
			.subscribe({
				next: () => {
					let message = this.data.isEditMode
						? this.translocoService.translate("Building updated successfully", {}, "shared")
						: this.translocoService.translate("Building added successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(true);
					if (!this.data.isEditMode) {
						this.buildingWrapperService.updateBuildingCount$.next();
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private setCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => (this.companyDetails = data)
			});
	}
}
