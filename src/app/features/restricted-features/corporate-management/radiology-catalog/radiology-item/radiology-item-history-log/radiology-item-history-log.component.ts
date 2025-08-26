import { Component, ViewChild } from "@angular/core";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-radiology-item-history-log",
	templateUrl: "./radiology-item-history-log.component.html",
	styleUrls: ["./radiology-item-history-log.component.scss"]
})
export class RadiologyItemHistoryLogComponent {
	@ViewChild("radiologyItemHistoryLogComponent") radiologyItemHistoryLogComponent: DrawerComponent;

	public statusEnum = StatusEnum;
	public scrollTypeEnum = ScrollTypeEnum;
	public historyLogList: Array<HistoryLogList> = [];

	ngOnInit(): void {
		// this.scrollListener(ScrollTypeEnum.HISTORY_LOG, 70, 15, () =>
		// {
		// });
	}

	toggleDrawer() {
		this.radiologyItemHistoryLogComponent.toggle();
	}
}
