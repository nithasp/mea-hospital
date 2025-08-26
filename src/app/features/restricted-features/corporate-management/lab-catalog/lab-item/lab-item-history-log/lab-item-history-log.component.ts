import { Component, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-lab-item-history-log",
	templateUrl: "./lab-item-history-log.component.html",
	styleUrls: ["./lab-item-history-log.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class LabItemHistoryLogComponent {
	@ViewChild("labItemHistoryLogComponent") labItemHistoryLogComponent: DrawerComponent;

	public statusEnum = StatusEnum;
	public scrollTypeEnum = ScrollTypeEnum;
	public historyLogList: Array<HistoryLogList> = [];

	ngOnInit(): void {
		// this.scrollListener(ScrollTypeEnum.HISTORY_LOG, 70, 15, () =>
		// {
		// });
	}

	toggleDrawer() {
		this.labItemHistoryLogComponent.toggle();
	}
}
