import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from "@angular/core";
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, ValidatorFn } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FormControlErrorEnum } from "@shared/enums/form-control-error.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { validatorFnType } from "@shared/models/computed-types/types";
import { FloorForm, FloorFormModel } from "@shared/models/forms/floor.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { BuildingViewModel } from "@shared/models/view/building.view";
import { FloorViewModel } from "@shared/models/view/floor.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";

@Component({
	selector: "app-floor-form",
	templateUrl: "./floor-form.component.html",
	styleUrls: ["./floor-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class FloorFormComponent extends BaseComponent implements OnInit, OnChanges {
	@ViewChild(TableBaseComponent, { static: false })
	floorListTableComponent: TableBaseComponent;
	@Input() showAddMoreOption = false;
	@Input() floorData: FloorViewModel;
	@Input() savedFloors: FloorViewModel[] = [];
	@Input() msoIdUlid: string = "";
	@Input() savedBuildingId: string | undefined;

	duplicateFloors: BuildingViewModel[] = [];
	scrollTypeEnum = ScrollTypeEnum;

	locallyAddedFloors: Array<FloorFormModel> = [];
	deletedFloors: Array<string> = [];
	floorFormGroup: FormGroup<FloorForm>;

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private buildingWrapperService: BuildingWrapperService
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes && changes["savedFloors"]) {
			this.savedFloors.forEach(i => {
				this.savedFloors = this.savedFloors.concat(this.savedFloors.fill(i, 25));
			});
		}
	}

	ngOnInit() {
		this.initializeForm();
	}

	initializeForm() {
		this.floorFormGroup = this.fb.group<FloorForm>(new FloorForm());
		if (!this.showAddMoreOption && this.floorData) {
			this.floorFormGroup.patchValue(FloorFormModel.mapFromViewModel(this.floorData));
			this.formService.setInitialFormValue(this.floorFormGroup.value);
		}
		this.setFloodIdValidator();
	}

	addNewForm() {
		this.floorFormGroup?.markAllAsTouched();
		if (this.floorFormGroup.invalid) {
			return;
		}
		const formValue = this.floorFormGroup.value as FloorFormModel;
		formValue.msoIdUlid = this.msoIdUlid;
		this.locallyAddedFloors.push(formValue);
		this.resetForm();
	}

	resetForm() {
		this.floorFormGroup.reset();
		this.setFloodIdValidator();
	}

	removeSavedFloor(floor: FloorViewModel, i: number) {
		this.savedFloors.splice(i, 1);
		this.deletedFloors.push(floor.idUlid);
	}

	removeLocallyAddedFloor(floor: FloorFormModel, i: number) {
		this.locallyAddedFloors.splice(i, 1);
	}

	floorIdValidatorFn(): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const formControl = control as FormControl;
			const hasError = [...this.savedFloors, ...this.locallyAddedFloors].some(
				floor => floor.floorId === formControl.value
			);
			return hasError ? { [FormControlErrorEnum.DUPLICATE]: true } : null;
		};
	}

	setFloodIdValidator() {
		this.floorFormGroup.controls.floorId.addValidators(this.floorIdValidatorFn());
	}

	floorFormValue: validatorFnType<FormGroup<FloorForm>> = () => ({
		group: this.floorFormGroup,
		fields: ["floorId", "floorName", "description", "note"]
	});

	onFloorNameBlur() {
		this.duplicateFloors = [];
		if (this.floorData.title === this.floorFormGroup.value.floorName) {
			return;
		}
		const filters: ICommonFilters = {
			q: {
				filters: {
					title: this.floorFormGroup.value.floorName,
					parentMsoLocationIdUlid: this.savedBuildingId
				}
			}
		};
		this.buildingWrapperService
			.checkDuplicateBuildingOrFloor(this.msoIdUlid, "floors", filters)
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					this.duplicateFloors = response;
				}
			});
	}
}
