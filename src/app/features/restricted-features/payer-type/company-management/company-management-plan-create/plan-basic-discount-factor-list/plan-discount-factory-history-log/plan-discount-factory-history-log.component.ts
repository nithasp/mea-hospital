import { Component, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";

@Component({
	selector: "app-plan-discount-factory-history-log",
	templateUrl: "./plan-discount-factory-history-log.component.html",
	styleUrls: ["./plan-discount-factory-history-log.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerType" }]
})
export class PlanDiscountFactoryHistoryLogComponent {
	@ViewChild("discountFactorHistoryLogComponent") discountFactorHistoryLogComponent: DrawerComponent;

	public historyLogList: Array<HistoryLogList> = [];

	toggleDrawer() {
		this.discountFactorHistoryLogComponent.toggle();
	}
}
