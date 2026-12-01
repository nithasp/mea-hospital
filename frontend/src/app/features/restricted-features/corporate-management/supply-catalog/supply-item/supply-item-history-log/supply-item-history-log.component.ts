import { CommonModule } from "@angular/common";
import { Component, OnInit, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { HistoryLogValueTypeEnum } from "@shared/enums/history-log-value-type.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-supply-item-history-log",
	templateUrl: "./supply-item-history-log.component.html",
	styleUrls: ["./supply-item-history-log.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSupplyCatalog" }]
})
export class SupplyItemHistoryLogComponent extends BaseComponent implements OnInit {
	@ViewChild("supplyItemHistoryLog") supplyItemHistoryLog: DrawerComponent;

	public statusEnum = StatusEnum;
	public historyLogList: Array<HistoryLogList> = [];

	public scrollTypeEnum = ScrollTypeEnum;
	public valueTypeEnum = HistoryLogValueTypeEnum;

	constructor() {
		super();
	}

	ngOnInit(): void {
		// this.scrollListener(ScrollTypeEnum.HISTORY_LOG, 70, 15, () =>
		// {
		// });
	}

	toggleDrawer() {
		this.supplyItemHistoryLog.toggle();
	}
}
