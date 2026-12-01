import { moveItemInArray } from "@angular/cdk/drag-drop";
import { Component, OnInit, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatTable } from "@angular/material/table";
import { BaseComponent } from "@shared/components/base/base.component";
import { LabGroupFrom } from "@shared/models/forms/corp-lab-group.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";

@Component({
	selector: "app-lab-group-form",
	templateUrl: "./lab-group-form.component.html",
	styleUrls: ["./lab-group-form.component.scss"]
})
export class LabGroupFormComponent extends BaseComponent implements OnInit {
	public displayedColumns = ["sequence", "lab_item", "selected_lab_id", "action"];
	public dataSource: any = [];
	public isLoading: boolean;
	public patientCondition: any[];
	public isCommonTypeAdded: boolean = false;
	public labItemsSelectedIds: number[] = [];
	public labGroupItemFrom: FormGroup<LabGroupFrom>;
	public labItemFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "item_name_english"
	};

	labGroupArray = [{ sequence: 1, id: 0, item_id: "", selected_lab_id: "" }];

	@ViewChild("table") table!: MatTable<any>;

	constructor(private labCatalogService: CropLabCatalogWrapperService, private utilityService: UtilityService) {
		super();
	}

	ngOnInit(): void {
		this.dataSource = this.labGroupArray;
	}

	public reorderRows(newPosition: number, currentIndex: number) {
		if (newPosition > 0 && newPosition <= this.labGroupArray.length) {
			const movedElement = this.labGroupArray[currentIndex];
			this.labGroupArray.splice(currentIndex, 1);
			this.labGroupArray.splice(newPosition - 1, 0, movedElement);
		}
	}

	public removeRow(index: number) {
		if (this.labGroupArray.length > 1) {
			this.labGroupArray.splice(index, 1);
		} else {
			this.labGroupArray[0].item_id = "";
		}
		this.labItemsSelectedIds = [];
		this.labGroupArray?.map(labItem => {
			if (!!labItem.id) {
				this.labItemsSelectedIds.push(labItem.id);
			}
		});
		this.labGroupItemFrom.controls.lab_items.reset();
		this.labGroupItemFrom.patchValue({
			lab_items: [...this.labItemsSelectedIds]
		});
		this.dataSource = this.labGroupArray;
		this.dataSource = this.dataSource.map((labItem: any) => {
			const excludedItems = this.excludeItems(labItem.id);
			labItem.excludeItems = excludedItems;
			return labItem;
		});
		this.table.renderRows();
	}

	public dropTable(event: any) {
		const prevIndex = this.dataSource.findIndex((d: any) => d === event.item.data);
		moveItemInArray(this.dataSource, prevIndex, event.currentIndex);
		this.table.renderRows();
	}

	labItemAPi = (filters: ICommonFiltersV2 | any) => {
		return this.labCatalogService.getAutoCompleteLabItem(filters);
	};

	public patchLabItem(selectedData: any, index: number) {
		this.labGroupArray[index].id = selectedData?.id ?? null;
		this.labGroupArray[index].item_id = selectedData?.data.item_id ?? "-";
		if (selectedData?.id) {
			this.labItemsSelectedIds = [];
			this.labGroupArray?.map(labItem => {
				if (!!labItem.id) {
					this.labItemsSelectedIds.push(labItem.id);
				}
			});
			this.labGroupItemFrom.controls.lab_items.reset();
			this.labGroupItemFrom.patchValue({
				lab_items: [...this.labItemsSelectedIds]
			});
		}
		this.dataSource.map((data: any) => {
			data.excludeItems = this.excludeItems(data.id);
		});
	}

	public addNewRow() {
		const index = this.labGroupArray.length - 1;
		if (!!this.labGroupArray[index].item_id) {
			const newLabGroup = {
				sequence: index + 2,
				item_id: "",
				id: 0,
				excludeItems: this.excludeItems(),
				selected_lab_id: ""
			};
			this.labGroupArray.push(newLabGroup);
			this.dataSource = this.labGroupArray;
			this.table.renderRows();
		}
	}
	public excludeItems(selectedId: number | null = null) {
		let labItemsSelectedIds = [...this.labItemsSelectedIds];
		labItemsSelectedIds = [...new Set(labItemsSelectedIds)];
		if (selectedId) {
			labItemsSelectedIds = labItemsSelectedIds.filter(id => {
				return id !== selectedId;
			});
		}
		return labItemsSelectedIds;
	}
}
