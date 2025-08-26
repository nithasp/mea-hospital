import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { RadiologyCatlogHttpService } from "@shared/services/local-services/http/corp-radiology-catlog-http.service";
import { RadiologyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-catlog-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-diagnosis-code",
	standalone: true,
	templateUrl: "./diagnosis-code.component.html",
	styleUrls: ["./diagnosis-code.component.scss"],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" },
		RadiologyCatalogWrapperService,
		RadiologyCatlogHttpService
	],
	imports: [CommonModule, SelectComponent, TranslocoModule, ButtonComponent, IconComponent]
})
export class DiagnosisCodeComponent {
	@ViewChild("medicalCodeChildTemp") medcialCodeDroDown: SelectComponent;
	@Input() medicalCode: any;
	@Input() selectedMedicalParentIds: number[] = [];
	@Input() isShowRemove: boolean = false;
	@Output() selectionChanged: EventEmitter<{ data: any; actionType: string }> = new EventEmitter<{
		data: any;
		actionType: string;
	}>();
	@Output() removeMedicalCode: EventEmitter<void> = new EventEmitter<void>();

	constructor(private radiologyCatalogService: RadiologyCatalogWrapperService) {}

	public medicalCodeParent: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "code_id",
		is_active: 1
	};
	public medicalCodeChild: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		child: true,
		master_code_id: null,
		search_in: "code_id",
		is_active: 1
	};
	public currentMasterCodeParentId: number;

	public medicalCodeArray: any = [
		{
			medicalCodeParentId: null,
			medicalCodeChildId: [],
			selectedParentId: null,
			selectedChildId: null,
			excludeItems: [0],
			medicalCodeChild: { ...this.medicalCodeChild }
		}
	];

	medicalCodeParentApi = (filter: ICommonFiltersV2 | any) => {
		this.radiologyCatalogService.getAuoCompleteMedicalCodeParent(filter).subscribe((Res: any) => {});
		return this.radiologyCatalogService.getAuoCompleteMedicalCodeParent(filter);
	};

	medicalCodeChildApi = (filter: ICommonFiltersV2 | any) => {
		if (filter.page_no > 1) delete filter.selected_id;
		filter.master_code_id = this.medicalCode.medicalCodeParentId;
		filter.child = true;
		this.radiologyCatalogService.getAuoCompleteMedicalCodeChildList(filter).subscribe((Res: any) => {});
		return this.radiologyCatalogService.getAuoCompleteMedicalCodeChildList(filter);
	};

	public parentSelectedChanges(data: any) {
		this.medicalCode.medicalCodeChildId = [];
		if (data) {
			this.currentMasterCodeParentId = data.id;
			this.medicalCode.medicalCodeParentId = data.id;
			this.medcialCodeDroDown.control.reset();
			delete this.medcialCodeDroDown.pageConfigV2.selected_id;
			this.medcialCodeDroDown.loadDataFromServerV2();
			this.medcialCodeDroDown.displayedOptions = [];
			this.medicalCode.medicalCodeChildId = [];
			this.medcialCodeDroDown.chipData = [];
		}

		this.selectionChanged.emit({ data: this.medicalCode, actionType: "parent" });
	}

	public childSelectedChanges(data: any) {
		const childIds: any = [];
		if (data.length > 0) {
			data.map((childData: any) => {
				childIds.push(childData.id);
			});
		}
		if (childIds.length >= 1) {
			this.medicalCode.medicalCodeChildId = childIds;
		}
		this.selectionChanged.emit({ data: this.medicalCode, actionType: "parent" });
	}

	public excludeItems(selectedId: number | null = null, selectedArray: any[]) {
		let selectedIds = [...selectedArray];
		selectedIds = [...new Set(selectedIds)];
		selectedIds = selectedIds.filter(id => {
			if (selectedId) {
				return id !== selectedId;
			} else {
				return id;
			}
		});
		return selectedIds;
	}

	public addMedicalCode() {
		const Lastindex = this.medicalCode.length - 1;
		if (!!this.medicalCode[Lastindex].medicalCodeParentId) {
			this.medicalCode.map((requiredForm: any) => {
				this.selectedMedicalParentIds.push(requiredForm.medicalCodeParentId);
				requiredForm.excludeItems = this.excludeItems(
					Number(requiredForm.medicalCodeParentId),
					this.selectedMedicalParentIds
				);
			});
			this.medicalCode.push({
				medicalCodeParentId: null,
				medicalCodeChildId: [],
				selectedParentId: null,
				selectedChildId: null,
				excludeItems: this.excludeItems(null, this.selectedMedicalParentIds),
				medicalCodeChild: { ...this.medicalCodeChild }
			});
		}
	}

	public removeMedcialCode() {
		this.removeMedicalCode.emit();
	}
}
