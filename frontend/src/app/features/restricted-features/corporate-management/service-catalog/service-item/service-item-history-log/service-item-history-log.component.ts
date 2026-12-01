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
	selector: "app-service-item-history-log",
	templateUrl: "./service-item-history-log.component.html",
	styleUrls: ["./service-item-history-log.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class ServiceItemHistoryLogComponent extends BaseComponent implements OnInit {
	@ViewChild("serviceItemHistoryLog") serviceItemHistoryLog: DrawerComponent;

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
		this.serviceItemHistoryLog.toggle();
	}
}
