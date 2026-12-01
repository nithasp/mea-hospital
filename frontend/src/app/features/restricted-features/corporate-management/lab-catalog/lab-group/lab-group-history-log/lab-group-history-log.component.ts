import { Component, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-lab-group-history-log",
	templateUrl: "./lab-group-history-log.component.html",
	styleUrls: ["./lab-group-history-log.component.scss"]
})
export class LabGroupHistoryLogComponent {
	@ViewChild("labGroupHistoryLogComponent") labGroupHistoryLogComponent: DrawerComponent;

	public statusEnum = StatusEnum;
	public scrollTypeEnum = ScrollTypeEnum;
	public historyLogList: Array<HistoryLogList> = [];

	ngOnInit(): void {
		// this.scrollListener(ScrollTypeEnum.HISTORY_LOG, 70, 15, () =>
		// {
		// });
	}

	toggleDrawer() {
		this.labGroupHistoryLogComponent.toggle();
	}
}
