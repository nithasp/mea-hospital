import { Component, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";

@Component({
	selector: "app-insurance-management-history-logs",
	templateUrl: "./insurance-management-history-logs.component.html",
	styleUrls: ["./insurance-management-history-logs.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerInsuranceManagement" }]
})
export class InsuranceManagementHistoryLogsComponent {
	@ViewChild("HistoryLogComponent") HistoryLogComponent: DrawerComponent;

	public historyLogList: Array<HistoryLogList> = [];

	toggleDrawer() {
		this.HistoryLogComponent.toggle();
	}
}
