import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BuildingEntityEnum } from "@shared/enums/building-entity.enum";
import { BuildingForm, BuildingFormModel } from "@shared/models/forms/building.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { BuildingViewModel } from "@shared/models/view/building.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";

@Component({
	selector: "app-building-form",
	templateUrl: "./building-form.component.html",
	styleUrls: ["./building-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class BuildingFormComponent extends BaseComponent implements OnInit {
	@Input() buildingEntity: BuildingEntityEnum;
	@Input() buildingData?: BuildingViewModel;
	@Input() entityTitle: string;
	@Input() companyName: string | null = null;
	@Input() entityId: string;

	buildingFormGroup: FormGroup<BuildingForm>;

	buildingEntityEnum = BuildingEntityEnum;
	duplicateBuilding: BuildingViewModel[] = [];

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private buildingWrapperService: BuildingWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

	initializeForm() {
		this.buildingFormGroup = this.fb.group<BuildingForm>(new BuildingForm());
		if (this.buildingData) {
			this.buildingFormGroup.patchValue(BuildingFormModel.mapFromViewModel(this.buildingData));
			this.formService.setInitialFormValue(this.buildingFormGroup.value);
		}
	}

	onBuildingNameBlur() {
		this.duplicateBuilding = [];
		const filters: ICommonFilters = {
			q: {
				filters: {
					title: this.buildingFormGroup.value.buildingName
				}
			}
		};
		this.buildingWrapperService
			.checkDuplicateBuildingOrFloor(this.entityId, "buildings", filters)
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					this.duplicateBuilding = response;
				}
			});
	}
}
