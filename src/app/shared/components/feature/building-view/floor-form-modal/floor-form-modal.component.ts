import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FloorFormComponent } from "@shared/components/feature/building-view/floor-form/floor-form.component";
import { BuildingEntityEnum } from "@shared/enums/building-entity.enum";
import { FloorFormModel } from "@shared/models/forms/floor.form";
import { BuildingPayload } from "@shared/models/payload/building.payload";
import { BuildingViewModel } from "@shared/models/view/building.view";
import { FloorViewModel } from "@shared/models/view/floor.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";

@Component({
	selector: "app-floor-form-modal",
	templateUrl: "./floor-form-modal.component.html",
	styleUrls: ["./floor-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class FloorFormModalComponent extends BaseComponent {
	@ViewChild(FloorFormComponent) floorFormComponent?: FloorFormComponent;

	isSaving = false;

	constructor(
		private translocoService: TranslocoService,
		private buildingWrapperService: BuildingWrapperService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<FloorFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			showAddMoreOption: boolean;
			id: string; // id of hospital / clinic
			selectedBuilding: BuildingViewModel;
			selectedFloor: FloorViewModel;
			buildingEntity: BuildingEntityEnum;
		},
		private formService: FormService
	) {
		super();
	}

	saveFloor() {
		this.floorFormComponent?.floorFormGroup.markAllAsTouched();
		if (this.floorFormComponent?.floorFormGroup?.invalid) {
			return;
		}
		if (this.data && this.formService.compareValues(this.floorFormComponent?.floorFormGroup.value, this.matDialogRef)) {
			return;
		}

		this.updateFloor();
	}

	private updateFloor() {
		this.isSaving = true;
		const payload = BuildingPayload.mapFromViewModel(this.data.selectedBuilding);
		payload.mapFloors([this.floorFormComponent?.floorFormGroup.value as FloorFormModel], []);
		this.buildingWrapperService
			.addBuilding(this.data.id, payload)
			.pipe(
				finalize(() => (this.isSaving = false)),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Floor updated successfully", {}, "shared")
					);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
