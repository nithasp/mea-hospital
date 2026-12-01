import { Component, Input, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";

@Component({
	selector: "app-medical-record-log-history-print",
	templateUrl: "./medical-record-log-history-print.component.html",
	styleUrls: ["./medical-record-log-history-print.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class MedicalRecordLogHistoryPrintComponent extends BaseComponent implements OnInit {
	@Input() medicalLogs: MedicalRecordViewModel[] = [];

	currentUser: AppUserViewModel = {} as AppUserViewModel;
	currentDateTime = getCurrentLocalDateTime();
	constructor(private authService: AuthenticationService) {
		super();
	}

	ngOnInit() {
		this.getCurrentUser();
	}

	getCurrentUser() {
		this.authService.currentUser$.subscribe({
			next: response => {
				this.currentUser = response;
			}
		});
	}
}
