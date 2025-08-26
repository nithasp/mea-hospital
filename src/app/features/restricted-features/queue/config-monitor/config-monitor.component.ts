import { finalize, of } from "rxjs";

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { getCurrentDepartment } from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { QueueStationPayload } from "@shared/models/payload/queue-monitor-config.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { QueueSystemHttpService } from "@shared/services/local-services/http/queue-system.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { IRadioWithImage } from "@ui/controls/input-radio-with-img/input-radio-with-img.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { MonitorForm, MonitorFormModel } from "../models/forms/monitor.form";
import { IGettypework } from "../models/interfaces/IGettypework";

@Component({
	selector: "app-config-monitor",
	templateUrl: "./config-monitor.component.html",
	styleUrls: ["./config-monitor.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "queue" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfigMonitorComponent extends BaseComponent implements OnInit {
	id: number | null;
	isEditMode: boolean = false;
	monitorFormGroup: FormGroup<MonitorForm>;

	optionCounter: AutoCompleteOption<any>[];
	numbersArray: Array<any> = Array.from({ length: 5 }, (_, index) => index);

	optionTypework: AutoCompleteOption<any>[];
	typewordData: IGettypework[] = [];
	public isLoading = false;
	public isEnumDataLoading: boolean = false;
	public facilityResourceType: number;

	constructor(
		private router: Router,
		private fb: FormBuilder,
		private route: ActivatedRoute,
		private queueSystemHttpService: QueueSystemHttpService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private cdr: ChangeDetectorRef
	) {
		super();
	}

	radioTemplate: Array<IRadioWithImage> = [
		{
			value: 1,
			label$: this.translocoService.selectTranslate("Layout 1", {}, "queue"),
			img: "../../../../../assets/images/monitor/Layout01.jpg"
		},
		{
			value: 2,
			label$: this.translocoService.selectTranslate("Layout 2", {}, "queue"),
			img: "../../../../../assets/images/monitor/Layout02.jpg"
		},
		{
			value: 3,
			label$: this.translocoService.selectTranslate("Layout 3", {}, "queue"),
			img: "../../../../../assets/images/monitor/Layout03.jpg"
		},
		{
			value: 4,
			label$: this.translocoService.selectTranslate("Layout 4", {}, "queue"),
			img: "../../../../../assets/images/monitor/Layout04.jpg"
		}
	];
	ngOnInit() {
		this.handleParams();
		this.getFacilityStationTypeEnum();
		this.loadResources();
	}

	loadResources() {
		this.isLoading = true;

		this.initializeForm();

		if (this.id) {
			const _data = this.queueSystemHttpService.monitor;

			if (_data) {
				const mappedData = MonitorFormModel.mapform(_data);

				this.monitorFormGroup.patchValue(mappedData);
				this.monitorFormGroup.controls.idMonitor.setValue(mappedData.idMonitor!);
				this.monitorFormGroup.controls.id.setValue(this.id);

				if (mappedData.leftServicesPoint && mappedData.leftNurseStation) {
					this.generateStationCounterAndSetValues(mappedData.leftNurseStation, mappedData.leftServicesPoint, true);
				}

				if (mappedData.rightServicesPoint && mappedData.rightNurseStation) {
					this.generateStationCounterAndSetValues(mappedData.rightNurseStation, mappedData.rightServicesPoint, false);
				}
			} else {
				this.monitorFormGroup.controls.template.setValue(1);
			}

			this.isLoading = false;
		}
	}

	private generateStationCounterAndSetValues(nurseStationUuid: string, servicesPoint: string[], isLeft: boolean): void {
		const normalizedServicesPoint = servicesPoint.flatMap(point => point.split(",")).map(value => value.trim());

		this.generateStationCounter(nurseStationUuid).then(() => {
			if (this.optionCounter && this.optionCounter.length > 0) {
				if (isLeft) {
					this.monitorFormGroup.controls.leftServicesPoint.setValue([...normalizedServicesPoint]);
				} else {
					this.monitorFormGroup.controls.rightServicesPoint.setValue([...normalizedServicesPoint]);
				}

				this.cdr.detectChanges();
			}
		});
	}

	generateStationCounter(stationUuid: string): Promise<void> {
		return new Promise((resolve, reject) => {
			this.nurseStationWrapperService
				.getNurseStation(stationUuid)
				.pipe(this.pickUntil())
				.subscribe({
					next: response => {
						this.optionCounter = response.stationQueues.map(queue => ({
							id: queue.id,
							value: queue.servicePointNameEng,
							thaiValue: queue.servicePointNameThai,
							data: queue
						}));
						this.cdr.detectChanges();
						resolve();
					},
					error: err => {
						console.error("Error fetching nurse station data:", err);
						reject(err);
					}
				});
		});
	}

	initializeForm() {
		this.monitorFormGroup = this.fb.group<MonitorForm>(new MonitorForm());
	}

	handleParams() {
		this.id = this.route.snapshot.params["idMonitor"];
	}

	get isEdit(): boolean {
		return !!this.id;
	}

	getTemplateFields(): { [key: string]: string } {
		const template = this.monitorFormGroup.controls.template.value;
		let fieldTitles: { [key: string]: string } = {};

		// Generate dynamic running numbers for labels and IDs based on template
		switch (template) {
			case 1:
				fieldTitles = this.generateFieldTitles([
					{ label: "Title for Station No. (1)", elementId: "titleForStationNoLeft" },
					{ label: "Title for Queue No. (2)", elementId: "titleForQueueNoLeft" },
					{ label: "Title for Service Point No. (3)", elementId: "titleForServicePointNoLeft" },
					{ label: "Title for Wait Queue No. (4)", elementId: "titleForWaitingQNoLeft" },
					{ label: "Title for Missed Queue No. (5)", elementId: "titleForMissedQNoLeft" },
					{ label: "Title for Station No. (6)", elementId: "titleForStationNoRight" },
					{ label: "Title for Queue No. (7)", elementId: "titleForStationNoRight" },
					{ label: "Title for Service Point No. (8)", elementId: "titleForServicePointNoRight" },
					{ label: "Title for Wait Queue No. (9)", elementId: "titleForWaitingQNoRight" },
					{ label: "t('Title for Missed Queue No. (10)", elementId: "titleForMissedQNoRight" }
				]);
				break;
			case 2:
				fieldTitles = this.generateFieldTitles([
					{ label: "Title for Station No. (1)", elementId: "titleForStationNoLeft" },
					{ label: "Title for Queue No. (2)", elementId: "titleForQueueNoLeft" },
					{ label: "Title for Service Point No. (3)", elementId: "titleForServicePointNoLeft" },
					{ label: "Title for Wait Queue No. (4)", elementId: "titleForWaitingQNoLeft" },
					{ label: "Title for Missed Queue No. (5)", elementId: "titleForMissedQNoLeft" },
					{ label: "Title for Station No. (6)", elementId: "titleForStationNoRight" },
					{ label: "Title for Queue No. (7)", elementId: "titleForStationNoRight" },
					{ label: "Title for Service Point No. (8)", elementId: "titleForServicePointNoRight" },
					{ label: "Title for Wait Queue No. (9)", elementId: "titleForWaitingQNoRight" },
					{ label: "t('Title for Missed Queue No. (10)", elementId: "titleForMissedQNoRight" }
				]);
				break;
			case 3:
				fieldTitles = this.generateFieldTitles([
					{ label: "Title for Station No. (1)", elementId: "titleForStationNoLeft" },
					{ label: "Title for Queue No. (2)", elementId: "titleForQueueNoLeft" },
					{ label: "Title for Service Point No. (3)", elementId: "titleForServicePointNoLeft" },
					{ label: "Title for wait call Queue (4)", elementId: "titleForWaitCallQueueFooter" },
					{ label: "Title for miss Queue (5)", elementId: "titleForMissQueueFooter" }
				]);
				break;
			case 4:
				fieldTitles = this.generateFieldTitles([
					{ label: "Title for Station No. (1)", elementId: "titleForStationNoLeft" },
					{ label: "Title for Queue No. (2)", elementId: "titleForQueueNoLeft" },
					{ label: "Title for wait call Queue (3)", elementId: "titleForWaitCallQueueFooter" },
					{ label: "Title for wait call Queue (3)", elementId: "titleForWaitCallQueueFooter" },
					{ label: "Title for miss Queue (4)", elementId: "titleForMissQueueFooter" }
				]);
				break;
			default:
				fieldTitles = this.generateFieldTitles([
					{ label: "Title for Station No. (1)", elementId: "titleForStationNoLeft" },
					{ label: "Title for Queue No. (2)", elementId: "titleForQueueNoLeft" },
					{ label: "Title for Service Point No. (3)", elementId: "titleForServicePointNoLeft" },
					{ label: "Title for Wait Queue No. (4)", elementId: "titleForWaitingQNoLeft" },
					{ label: "Title for Missed Queue No. (5)", elementId: "titleForMissedQNoLeft" },
					{ label: "Title for Station No. (6)", elementId: "titleForStationNoRight" },
					{ label: "Title for Queue No. (7)", elementId: "titleForStationNoRight" },
					{ label: "Title for Service Point No. (8)", elementId: "titleForServicePointNoRight" },
					{ label: "Title for Wait Queue No. (9)", elementId: "titleForWaitingQNoRight" },
					{ label: "t('Title for Missed Queue No. (10)", elementId: "titleForMissedQNoRight" }
				]);
				break;
		}
		return fieldTitles;
	}

	generateFieldTitles(fields: Array<{ label: string; elementId: string }>): { [key: string]: string } {
		return fields.reduce((acc, field, index) => {
			acc[`title${index + 1}`] = field.label;
			acc[`title${index + 1}Id`] = field.elementId;
			return acc;
		}, {} as { [key: string]: string });
	}

	checkTemplateFooter(): boolean {
		return this.monitorFormGroup.controls.template.value === 3 || this.monitorFormGroup.controls.template.value === 4;
	}
	checkTemplateRight(): boolean {
		return this.monitorFormGroup.controls.template.value !== 3 && this.monitorFormGroup.controls.template.value !== 4;
	}

	checkTemplateNoFour(): boolean {
		return this.monitorFormGroup.controls.template.value === 4;
	}

	back() {
		this.navigateToListingWithPageState(this.router, ["../.."], {
			relativeTo: this.route
		});
	}

	saveMonitor() {
		if (this.monitorFormGroup.invalid) {
			this.monitorFormGroup.markAllAsTouched();
			// return;
		}

		const formVal = this.monitorFormGroup.getRawValue();
		const payload = QueueStationPayload.mapFromFormModel(formVal);

		this.updateConfigMonitor(payload);
	}

	updateConfigMonitor(payload: QueueStationPayload) {
		this.queueSystemHttpService
			.setMonitorConfig(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMsg = this.translocoService.translate(this.isEdit ? "update_msg" : "create_msg", {}, "queue");
					this.utilityService.showSnackBarCloseLabel(successMsg);
					this.back();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	functionChecktemplateLayoutFour(): boolean {
		return this.monitorFormGroup.controls.template.value !== 4;
	}

	selectedStationChange(data: any, isLeft: boolean) {
		if (!data) {
			if (isLeft) {
				this.monitorFormGroup.controls.leftServicesPoint.reset();
			} else {
				this.monitorFormGroup.controls.rightServicesPoint.reset();
			}
			this.optionCounter = [];
			this.cdr.detectChanges();
		}
		this.generateStationCounter(data.id);
	}

	// generateStationCounter(stationUuid: string) {
	// 	this.nurseStationWrapperService
	// 		.getNurseStation(stationUuid)
	// 		.pipe(this.pickUntil())
	// 		.subscribe({
	// 			next: response => {
	// 				this.optionCounter = [];
	// 				const stationQueues = response.stationQueues.map(queue => ({
	// 					id: queue.id,
	// 					value: queue.servicePointNameEng,
	// 					thaiValue: queue.servicePointNameThai,
	// 					data: queue
	// 				}));
	// 				this.optionCounter.push(...stationQueues);

	// 				this.cdr.detectChanges();
	// 			}
	// 		});
	// }

	private getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(this.pickUntil())
			.subscribe({
				next: facilityResp => {
					this.facilityResourceType = facilityResp.items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	public nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = {
			department: getCurrentDepartment(),
			facilityResourceType: this.facilityResourceType,
			status: true
		};

		if (!getCurrentDepartment()) return of([]);

		return this.nurseStationWrapperService.getAllNurseStationForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this.cdr.markForCheck();
			})
		);
	};
}
