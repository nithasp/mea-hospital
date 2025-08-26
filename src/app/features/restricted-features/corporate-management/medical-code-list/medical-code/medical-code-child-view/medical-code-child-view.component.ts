import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-medical-code-child-view",
	templateUrl: "./medical-code-child-view.component.html",
	styleUrls: ["./medical-code-child-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class MedicalCodeChildViewComponent {
	@ViewChild("medicalCodeDrawer") medicalCodeDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{
		actionType: string;
		viewModalData: MedicalCodeChildViewModal;
	}> = new EventEmitter<{ actionType: string; viewModalData: MedicalCodeChildViewModal }>();

	public viewModalData: MedicalCodeChildViewModal;
	public parentName: string;
	public statusEnum = StatusEnum;
	public showDelete: boolean = false;
	public showEdit: boolean = true;

	constructor(private translocoService: TranslocoService) {}

	public toggleDrawer() {
		this.medicalCodeDrawer.toggle();
	}

	public mapKeywords(row: MedicalCodeChildViewModal) {
		const keyWords = row?.keywords || [];
		return keyWords.reduce((acc, keyword, index) => {
			const id = index;
			const value = keyword;
			return [...acc, { id, value }];
		}, [] as IChipSet[]);
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
