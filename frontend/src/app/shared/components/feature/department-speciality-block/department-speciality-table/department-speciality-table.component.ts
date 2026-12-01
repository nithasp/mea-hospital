import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { SpecialityFormModel } from "@shared/models/forms/department.form";
import { SpecialityViewModel } from "@shared/models/view/department.view";
import { IChipStatus } from "@ui/chips/chips.interfaces";

@Component({
	selector: "app-department-speciality-table",
	templateUrl: "./department-speciality-table.component.html",
	styleUrls: ["./department-speciality-table.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class DepartmentSpecialityTableComponent {
	@Input() viewData: SpecialityViewModel[] = [];
	@Input() formData: SpecialityFormModel[] = [];
	@Input() mode: "view" | "edit" = "view";
	@Input() showEdit: boolean = true;
	@Input() elementId: string;
	@Input() isStatusVisible: boolean = false;
	@Input() editIndex: number;

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		speciality: SpecialityViewModel | SpecialityFormModel | null;
	}>();
	@Output() deleteClicked = new EventEmitter<{
		index: number | null;
		speciality: SpecialityViewModel | SpecialityFormModel | null;
	}>();
	@Output() specialtyStatusChanged = new EventEmitter<{
		specialty: SpecialityViewModel;
		index: number;
		isActive: boolean;
	}>();

	specialtyStatus: IChipStatus[] = [
		{
			id: true,
			value$: this.translocoService.selectTranslate("Active", {}, "shared"),
			status: "active"
		},
		{
			id: false,
			value$: this.translocoService.selectTranslate("Inactive", {}, "shared"),
			status: "inactive"
		}
	];

	constructor(private translocoService: TranslocoService) {}

	onEditClicked(index: number, speciality: SpecialityViewModel | SpecialityFormModel) {
		this.editClicked.emit({ index, speciality });
	}

	onDeleteClicked(index: number, speciality: SpecialityViewModel | SpecialityFormModel) {
		this.deleteClicked.emit({ index, speciality });
	}

	updateSpecialtyStatus(specialty: SpecialityViewModel, index: number, $event: string | number | boolean) {
		this.specialtyStatusChanged.emit({
			specialty: specialty,
			index: index,
			isActive: $event as boolean
		});
	}
}
