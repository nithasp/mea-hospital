import { finalize } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { BaseComponent } from "@shared/components/base/base.component";
import { MonitorCallViewModel, MonitorDataViewModel } from "@shared/models/view/patient-queue-monitor.view";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { QueueHttpService } from "@shared/services/local-services/http/queue-http-service";
import { QueueWrapperService } from "@shared/services/local-services/wrapper/queue-wrapper-service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

import { QueueMonitorComponent } from "./queue-monitor/queue-monitor.component";

@Component({
	selector: "app-queue-monitor-displays",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		CommonDateTimePipe,
		HeaderModule,
		PageLayoutsModule,
		BreadcrumbComponent,
		BlockInfoComponent,
		QueueMonitorComponent,
		BaseComponent,
		LoaderContentComponent
	],
	templateUrl: "./queue-monitor-displays.component.html",
	styleUrl: "./queue-monitor-displays.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "queue" }, QueueWrapperService, QueueHttpService]
})
export class QueueMonitorDisplaysComponent extends BaseComponent implements OnInit {
	public selectedLayout: number = 1;
	public isLoading = false;
	public layoutLeftData: {
		monitorCall: MonitorCallViewModel[];
		waitData: string[];
		holdData: string[];
		monitorData: MonitorDataViewModel;
	} = { monitorCall: [], waitData: [], holdData: [], monitorData: {} as any };

	public layoutRightData: {
		monitorCall: MonitorCallViewModel[];
		waitData: string[];
		holdData: string[];
		monitorData: MonitorDataViewModel;
	} = { monitorCall: [], waitData: [], holdData: [], monitorData: {} as any };
	public monitorId: string;

	constructor(
		private translocoService: TranslocoService,
		private queueWrapperService: QueueWrapperService,
		private utilityService: UtilityService,
		private route: ActivatedRoute
	) {
		super();
	}

	ngOnInit(): void {
		this.monitorId = this.route.snapshot.paramMap.get("monitorIds")!;
		this.route.queryParams.subscribe(params => {
			this.selectedLayout = +params["template"];
		});
		this.getMonitorDetails();
	}

	public getMonitorDetails() {
		this.isLoading = true;

		this.queueWrapperService
			.getMonitorDetailsById({ id: this.monitorId })
			.pipe(
				this.pickUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					response.getMonitorCall.forEach(each => {
						if (each.side === "left") {
							this.layoutLeftData.monitorCall.push(each);
						} else {
							this.layoutRightData.monitorCall.push(each);
						}
					});

					this.layoutLeftData.holdData = response.listQueueMonitor[0]?.hold ?? [];
					this.layoutLeftData.waitData = response.listQueueMonitor[0]?.wait ?? [];
					this.layoutLeftData.monitorData = response.monitorData;

					this.layoutRightData.holdData = response.listQueueMonitor[1]?.hold ?? [];
					this.layoutRightData.waitData = response.listQueueMonitor[1]?.wait ?? [];
					this.layoutRightData.monitorData = response.monitorData;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
