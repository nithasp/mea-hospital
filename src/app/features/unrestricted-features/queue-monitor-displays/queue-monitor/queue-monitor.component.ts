import { Subject, takeUntil } from "rxjs";

import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	ElementRef,
	HostListener,
	Input,
	NgZone,
	OnInit,
	ViewChild
} from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { OpdVisitQueueStatusEnum } from "@shared/enums/opd-visit-type.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { PatientMonitorLayoutConfig } from "@shared/models/interfaces/http/IPatientQueueMonitor";
import { MonitorCallViewModel, MonitorDataViewModel } from "@shared/models/view/patient-queue-monitor.view";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { QueueHttpService } from "@shared/services/local-services/http/queue-http-service";
import { QueueWrapperService } from "@shared/services/local-services/wrapper/queue-wrapper-service";
import { PatientQueueMonitorConnectorService } from "@shared/web-socket/connector/patient-queue-monitor-connector.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { WebsocketConnectionStatusEnum } from "@shared/enums/websocket.enum";

export interface MonitorDetails {
	monitorCall: MonitorCallViewModel[];
	waitData: string[];
	holdData: string[];
	monitorData: MonitorDataViewModel;
}

@Component({
	selector: "app-queue-monitor",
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
		IsEmptyPipe
	],
	templateUrl: "./queue-monitor.component.html",
	styleUrl: "./queue-monitor.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "queue" }, QueueWrapperService, QueueHttpService]
})
export class QueueMonitorComponent implements OnInit, AfterViewInit {
	@ViewChild("nurseWaitingContainer") nurseWaitingContainer!: ElementRef;
	@ViewChild("doctorWaitingContainer") doctorWaitingContainer!: ElementRef;
	@ViewChild("layoutContainer") layoutContainer!: ElementRef;
	@HostListener("document:keydown.escape", ["$event"])
	@Input({ required: true })
	layout: number;
	@Input({ required: true }) monitorIds: string;

	@Input() leftMonitor: MonitorDetails;
	@Input() rightMonitor: MonitorDetails;
	private unSub$ = new Subject<void>();

	public isFullScreen: boolean = false;

	public leftWaitColumns: string[][] = [];
	public rightWaitColumns: string[][] = [];
	public leftOnHoldColumns: string[][] = [];
	public rightOnHoldColumns: string[][] = [];

	public itemsPerSet = 4;
	public nurseScrollPosition = 0;
	public doctorScrollPosition = 0;

	public layoutConfig: { [key: number]: PatientMonitorLayoutConfig } = {
		1: {
			showNurse: true,
			showDoctor: true,
			block: 2,
			waitingPerColumn: 4,
			onHoldPerColumn: 6,
			showServicePoint: true,
			showQueue: true,
			showLogo: false
		},
		2: {
			showNurse: true,
			showDoctor: true,
			block: 2,
			waitingPerColumn: 8,
			onHoldPerColumn: 10,
			showServicePoint: true,
			showQueue: false,
			showLogo: false
		},
		3: {
			showNurse: true,
			showDoctor: false,
			block: 1,
			waitingPerColumn: 6,
			onHoldPerColumn: 10,
			showServicePoint: true,
			showQueue: true,
			showLogo: true
		},
		4: {
			showNurse: true,
			showDoctor: false,
			block: 1,
			waitingPerColumn: 6,
			onHoldPerColumn: 10,
			showServicePoint: false,
			showQueue: true,
			showLogo: true
		}
	};

	public audio = new Audio();
	public audioBlobUrls: string[] = [];
	public audioPlayedCount = 0;
	public isAudioPlaying = false;

	constructor(
		private ngZone: NgZone,
		private cdr: ChangeDetectorRef,
		private translocoService: TranslocoService,
		private queueMonitorConnectorService: PatientQueueMonitorConnectorService,
		private queueWrapperService: QueueWrapperService
	) {}

	get displayedLeftMonitorCall() {
		// Return up to 3 items from index 1 onwards
		return this.leftMonitor.monitorCall.slice(1, 4);
	}

	get displayedRightMonitorCall() {
		// Return up to 3 items from index 1 onwards
		return this.rightMonitor.monitorCall.slice(1, 4);
	}

	ngOnInit() {
		this.queueMonitorConnectorService.initSocketConnection();
		this.initSocketListener();
	}

	ngAfterViewInit() {
		this.initializeLeftLayout();
		this.initializeRightLayout();

		setTimeout(() => this.handleNewCheckIn("left"), 3000);
		setTimeout(() => this.handleNewCheckIn("right"), 5000);

		this.initAudioEventListener();
	}

	ngOnDestroy() {
		this.audio.pause();
		this.queueMonitorConnectorService.closeConnection();
		this.unSub$.next();
		this.unSub$.complete();
	}

	private initAudioEventListener() {
		this.audio.onended = () => {
			this.isAudioPlaying = false;
			this.audioPlayedCount++;

			setTimeout(() => {
				this.playAudio();
			}, 500);
		};
	}

	private getAudio(data: MonitorCallViewModel) {
		const payload = {
			message: data.audio_message,
			language: data.language
		};
		this.queueWrapperService
			.generateAudioByUrl(payload)
			.pipe(takeUntil(this.unSub$))
			.subscribe(res => {
				this.audioBlobUrls.push(URL.createObjectURL(res));

				!this.isAudioPlaying ? this.playAudio() : "";
			});
	}

	private playAudio() {
		if (this.audioPlayedCount >= this.audioBlobUrls.length) return;
		this.isAudioPlaying = true;
		this.audio.src = this.audioBlobUrls[this.audioPlayedCount];
		this.audio.play();
	}

	private initSocketListener(): void {
		this.queueMonitorConnectorService.connected$.pipe(takeUntil(this.unSub$)).subscribe(res => {
			if (res === WebsocketConnectionStatusEnum.CONNECTED_SUCCESSFULLY) {
				this.queueMonitorConnectorService.sendAddMonitor({ monitorId: this.monitorIds });
			}
		});

		this.queueMonitorConnectorService.listenMonitorDataUpdate(res => {
			if (res?.data?.queueData?.qin_num) {
				const formattedData = MonitorCallViewModel.mapFromHttpModel(res.data?.queueData ?? {});
				this.handleMonitorCallUpdates(formattedData);
			}
		});
	}

	private handleMonitorCallUpdates(formattedData: MonitorCallViewModel) {
		const targetMonitor = formattedData.side === "left" ? this.leftMonitor : this.rightMonitor;
		// Process changes based on old status
		this.processStatusChanges(formattedData, targetMonitor);
    formattedData.side === "right" ? this.processStatusChanges(formattedData, this.leftMonitor, false) : "";

		this.initializeLayout(targetMonitor);
	}


	private processStatusChanges(formattedData: MonitorCallViewModel, targetMonitor: MonitorDetails, dataUpdate = true) {
		// Remove the number from wait or hold arrays if it's moving to a call or if its status is updated
		let index = targetMonitor.waitData.indexOf(formattedData.qin_num);
		if (index !== -1) {
			targetMonitor.waitData.splice(index, 1);
		}

		index = targetMonitor.holdData.indexOf(formattedData.qin_num);
		if (index !== -1) {
			targetMonitor.holdData.splice(index, 1);
		}

		index = targetMonitor.monitorCall.findIndex(_x => _x.qin_num === formattedData.qin_num);
		targetMonitor.monitorCall.splice(index, 1);

		dataUpdate ? this.addOrUpdateMonitorCall(formattedData, targetMonitor) : "";
	}

	private addOrUpdateMonitorCall(formattedData: MonitorCallViewModel, targetMonitor: MonitorDetails) {
		// If the status is CALL, add it to the front
		if (formattedData.current_status === OpdVisitQueueStatusEnum.CALL) {
			const existingIndex = targetMonitor.monitorCall.findIndex(
				(item: { qin_num: string }) => item.qin_num === formattedData.qin_num
			);
			if (existingIndex !== -1) {
				// Update existing
				targetMonitor.monitorCall[existingIndex] = formattedData;
			} else {
				// Add new
				targetMonitor.monitorCall.unshift(formattedData);
			}

			this.getAudio(formattedData);
		} else if (formattedData.current_status === OpdVisitQueueStatusEnum.HOLD) {
			const existingIndex = targetMonitor.holdData.indexOf(formattedData.qin_num);
			if (existingIndex !== -1) {
				// Update existing
				targetMonitor.holdData[existingIndex] = formattedData.qin_num;
			} else {
				// Add new
				targetMonitor.holdData.unshift(formattedData.qin_num);
			}
		} else {
			const existingIndex = targetMonitor.waitData.indexOf(formattedData.qin_num);
			if (existingIndex !== -1) {
				// Update existing
				targetMonitor.waitData[existingIndex] = formattedData.qin_num;
			} else {
				// Add new
				targetMonitor.waitData.unshift(formattedData.qin_num);
			}
		}
	}

	private initializeLayout(targetMonitor: MonitorDetails) {
		if (targetMonitor === this.leftMonitor) {
			this.initializeLeftLayout();
		} else {
			this.initializeRightLayout();
		}
	}

	private initializeLeftLayout() {
		this.splitWaitingColumns(this.leftMonitor.waitData, "left");
		this.splitOnHold(this.leftMonitor.holdData, "left");
	}

	private initializeRightLayout() {
		this.splitWaitingColumns(this.rightMonitor.waitData, "right");
		this.splitOnHold(this.rightMonitor.holdData, "right");
	}

	private splitWaitingColumns(waitData: string[], type: "left" | "right") {
		const itemsPerColumn = this.layoutConfig[this.layout].waitingPerColumn;
    
		const columns: string[][] = [];
		for (let i = 0; i < waitData.length; i += itemsPerColumn) {
			columns.push(waitData.slice(i, i + itemsPerColumn));
		}

		if (type === "left") {
			this.leftWaitColumns = columns;
		} else {
			this.rightWaitColumns = columns;
		}
	}

	private splitOnHold(onHold: string[], type: "left" | "right") {
		const columns: string[][] = [];
		const numColumns = 2;
		const itemsPerColumn = this.layoutConfig[this.layout].onHoldPerColumn;

		for (let i = 0; i < numColumns; i++) {
			columns.push(onHold.slice(i * itemsPerColumn, (i + 1) * itemsPerColumn));
		}

		if (type === "left") {
			this.leftOnHoldColumns = columns;
		} else {
			this.rightOnHoldColumns = columns;
		}
	}

	private handleNewCheckIn(type: "left" | "right") {
		this.ngZone.run(() => {
			// Add new number
			if (type === "left" && this.leftMonitor.waitData.length) {
				this.splitWaitingColumns(this.leftMonitor.waitData, "left");

				// Scroll to last set
				const lastSetPosition = -(this.leftWaitColumns.length - 1) * 210;
				this.nurseScrollPosition = lastSetPosition;

				// Return to first set after 5 seconds
				setTimeout(() => {
					this.nurseScrollPosition = 0;
				}, 5000);
			} else if (this.rightMonitor.waitData.length) {
				this.splitWaitingColumns(this.rightMonitor.waitData, "right");

				// Scroll to last set
				const lastSetPosition = -(this.rightWaitColumns.length - 1) * 210;
				this.doctorScrollPosition = lastSetPosition;

				// Return to first set after 5 seconds
				setTimeout(() => {
					this.doctorScrollPosition = 0;
				}, 5000);
			}

			this.cdr.detectChanges();
		});
	}

	getGridColumnCount(): number {
		return this.layoutConfig[this.layout].showNurse && this.layoutConfig[this.layout].showDoctor ? 2 : 1;
	}

	toggleFullScreen() {
		if (!this.isFullScreen) {
			this.enterFullScreen();
		} else {
			this.exitFullScreen();
		}
	}

	enterFullScreen() {
		if (this.layoutContainer?.nativeElement) {
			const elem = this.layoutContainer.nativeElement;

			// Request full-screen
			elem
				.requestFullscreen()
				.then(() => {
					this.isFullScreen = true;

					// Apply scale transformation to fit the viewport
					this.applyScaleTransformation();
				})
				.catch((error: any) => {
					console.error("Error attempting to enable full-screen mode:", error.message);
				});
		}
	}

	exitFullScreen() {
		if (document.fullscreenElement === this.layoutContainer.nativeElement) {
			document
				.exitFullscreen()
				.then(() => {
					this.isFullScreen = false;

					// Reset scale transformation
					this.resetScaleTransformation();
				})
				.catch((error: any) => {
					console.error("Error attempting to exit full-screen mode:", error.message);
				});
		}
	}

	applyScaleTransformation() {
		if (this.layoutContainer?.nativeElement) {
			const elem = this.layoutContainer.nativeElement;

			const scaleX = window.innerWidth / elem.offsetWidth;
			const scaleY = window.innerHeight / elem.offsetHeight;

			const scale = Math.min(scaleX, scaleY);

			elem.style.transform = `scale(${scale})`;
			elem.style.transformOrigin = "top left";

			const offsetY = (window.innerHeight - elem.offsetHeight * scale) / 2;
			elem.style.position = "relative";
			elem.style.top = `${offsetY}px`;
		}
	}

	resetScaleTransformation() {
		if (this.layoutContainer?.nativeElement) {
			const elem = this.layoutContainer.nativeElement;

			elem.style.transform = "";
			elem.style.transformOrigin = "";
			elem.style.position = "";
			elem.style.top = "";
		}
	}

	public get isCurrentLangEN() {
		return this.translocoService.getActiveLang() === TranslationLanguageEnum.ENGLISH;
	}

	@HostListener("document:fullscreenchange", [])
	onFullScreenChange() {
		// Detect if the component's own container is in full-screen mode
		this.isFullScreen = document.fullscreenElement === this.layoutContainer.nativeElement;
	}
}
