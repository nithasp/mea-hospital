import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { IncomeTypeViewModal } from "@shared/models/view/income-type.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-income-type-view",
	templateUrl: "./income-type-view.component.html",
	styleUrls: ["./income-type-view.component.scss"]
})
export class IncomeTypeViewComponent {
	@ViewChild("incomeTypeDrawer") incomeTypeDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{
		actionType: string;
		viewModalData: IncomeTypeViewModal;
	}> = new EventEmitter<{ actionType: string; viewModalData: IncomeTypeViewModal }>();

	public statusEnum = StatusEnum;
	public viewModalData: IncomeTypeViewModal;
	public showEdit: boolean = true;
	public showDelete: boolean = false;

	public toggleDrawer() {
		this.incomeTypeDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}

	public formatIncomeType(row: IncomeTypeViewModal) {
		const typeList = row.type_name ?? [];
		return typeList.map((ele: { id: number; name: string }) => {
			return { id: ele.id, value: ele.name };
		}) as IChipSet[];
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
