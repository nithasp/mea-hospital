import { of, tap } from "rxjs";
import { finalize, map, switchMap } from "rxjs/operators";

import { CommonModule, DOCUMENT } from "@angular/common";
import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Inject,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	Output,
	Renderer2,
	SimpleChanges
} from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatRadioChange, MatRadioModule } from "@angular/material/radio";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { getCurrentNursingStation } from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IVisitStatus } from "@shared/models/interfaces/http/IAppointment";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { AppointmentQueueViewModel } from "@shared/models/view/appointment.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { OpdPatientListConnectorService } from "@shared/web-socket/connector/opd-patient-list-connector.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { AddiontalDoctorEnum } from "@shared/enums/additional-doctor.enum";

@Component({
	selector: "app-forward-to-doctor",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		FlagComponent,
		IconComponent,
		SelectComponent,
		InputRadioComponent,
		PersonComponent,
		InputTextComponent,
		ButtonComponent,
		MatRadioModule
	],
	providers: [NurseStationHttpService, NurseStationWrapperService],
	templateUrl: "./forward-to-doctor.component.html",
	styleUrls: ["./forward-to-doctor.component.scss"]
})
export class ForwardToDoctorComponent extends BaseComponent implements OnInit, OnChanges, OnDestroy {
	@Input() visitId: string | null;
	@Input() organizationId: string;
	@Input() selectedDoctor: string | undefined;
	@Input() queueSlot: number = 1;
	@Input() queueId: number | null;
	@Input() stationUuid: string | null;
	@Input() checkInDoctor: string = "-";
	@Input() showNoDoctorOption: boolean = false;

	@Output() doctorSelected: EventEmitter<IVisitStatus> = new EventEmitter<IVisitStatus>();

	radioDoctorType: IRadio[] = [];
	doctorQueueSelectionIndex = 0;
	doctorSelectSelectionIndex = 1;
	doctorControlId = new FormControl<string | null>(null);
	doctorControlValue = new FormControl<string | null>(null);
	doctorsListWithQueues: AppointmentQueueViewModel[] = [];
	isDocChange = false;
	inStationDoctorId: string;
	searchDoctorInStation = false;
	public queueSlotControl = new FormControl<number | null>(null);
	public queueCounterOptions: AutoCompleteOption<any>[] = [];
	public queueDrStationsUuIdControl = new FormControl<string | null>(null);

	constructor(
		private staffWrapperService: StaffWrapperService,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		@Inject(DOCUMENT) private document: Document,
		private renderer: Renderer2,
		private opdPatientListConnectorService: OpdPatientListConnectorService,
		private masterDataService: MasterDataService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private cdr: ChangeDetectorRef,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		if (this.stationUuid && this.visitId) {
			this.generateStationCounter(this.visitId!, this.stationUuid!);
		}

		if (this.selectedDoctor) {
			this.doctorControlId.setValue(this.selectedDoctor);
			this.inStationDoctorId = this.selectedDoctor;
		}
		this.getAllDoctors();
		this.addOverlayToolTip();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes && changes?.["queueSlot"]) {
			this.generateStationCounter(this.visitId!, this.stationUuid!);
		}
	}

	addOverlayToolTip() {
		this.renderer.addClass(this.document.body, "tooltip-overlay-container");
	}

	removeOverlayToolTip() {
		this.renderer.removeClass(this.document.body, "tooltip-overlay-container");
	}

	doctorList = (pageConfig: ICommonFilters, search: string) => {
		const doctorId = this.doctorControlId.value;
		pageConfig.q.selectedIdOnTop = doctorId ? [doctorId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { status: true };
		return this.staffWrapperService.getAllDoctorListForForwardToDoctor(this.organizationId as string, pageConfig).pipe(
			tap(response => {
				this.radioDoctorType = response.map(type => this.getDoctorRadioOptions(type));
			}),
			map(res => {
				return this.showNoDoctorOption
					? [
							{
								id: AddiontalDoctorEnum.NO_DOCTOR,
								data: {
									idUlid: "0",
									firstName: this.translocoService.translate(AddiontalDoctorEnum.NO_DOCTOR, {}, "shared"),
									firstName_th: this.translocoService.translate(AddiontalDoctorEnum.NO_DOCTOR, {}, "shared")
								},
								value: this.translocoService.translate(AddiontalDoctorEnum.NO_DOCTOR, {}, "shared"),
								thaiValue: this.translocoService.translate(AddiontalDoctorEnum.NO_DOCTOR, {}, "shared")
							},
							...res
					  ]
					: res;
			})
		);
	};

	getAllDoctors() {
		this.staffWrapperService
			.getAllDoctors(this.organizationId, {} as ICommonFilters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.doctorsListWithQueues = response.items.map((item, index) =>
						AppointmentQueueViewModel.mapFromHttpModel(item as any, index)
					);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getDoctorRadioOptions(data: AutoCompleteOption<IDoctorInfo>) {
		const info = {} as IRadio;
		if (data) {
			return { value: data.id, label: "s", thaiLabel: "t" } as IRadio;
		}
		return info;
	}

	onDoctorSelection(selectionValue: Array<AutoCompleteOption<IDoctorInfo>> | AutoCompleteOption<IDoctorInfo>) {
		if (!selectionValue) return;
		if (
			!(selectionValue as AutoCompleteOption<IDoctorInfo>).id &&
			!(selectionValue as AutoCompleteOption<IDoctorInfo>).value
		)
			return;
		this.inStationDoctorId = (selectionValue as AutoCompleteOption<IDoctorInfo>).id as string;
		this.doctorControlId.setValue((selectionValue as AutoCompleteOption<IDoctorInfo>).id as string);
		this.doctorControlValue.setValue(
			((selectionValue as AutoCompleteOption<IDoctorInfo>).value as string) ||
				((selectionValue as AutoCompleteOption<IDoctorInfo>).thaiValue as string)
		);
	}

	handleDoctorQueueSortChange(selectedIndex: number, sortOnName = false) {
		this.doctorQueueSelectionIndex = selectedIndex;
		if (sortOnName) {
			this.doctorsListWithQueues = this.doctorsListWithQueues.sort((a, b) =>
				(a.firstName || a.firstName_th).toLowerCase().localeCompare((b.firstName || b.firstName_th).toLowerCase())
			);
		} else {
			this.doctorsListWithQueues = this.doctorsListWithQueues.sort((a, b) => a.queueCount - b.queueCount);
		}
	}

	handleDoctorSelectChange(selectedIndex: number, isStation = false) {
		this.doctorSelectSelectionIndex = selectedIndex;
		this.searchDoctorInStation = isStation;
	}

	clearDoctorSelection() {
		this.doctorControlId.setValue(null);
		this.doctorControlValue.setValue(null);
		this.inStationDoctorId = "";
	}

	onServicePointSelection(data: any) {
		this.queueDrStationsUuIdControl.setValue(data.data.idUlid);
	}

	updateAppointmentQueue() {
		// this.queueSlotControl.markAsTouched();
		if (!this.doctorControlId.value || !this.visitId) return;
		const doctorUlid =
			this.doctorControlId.value === AddiontalDoctorEnum.NO_DOCTOR
				? null
				: this.inStationDoctorId || this.doctorControlId.value;

		this.isDocChange = true;

		this.opdWrapperService
			.forwardToDoctor(this.visitId, {
				doctorStaffIdUlid: doctorUlid,
				doctorStationQueueIdUlid: this.queueDrStationsUuIdControl.value!
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isDocChange = false;
				}),
				switchMap(response => {
					if (!response) return of(false);

					if (response.doctor) {
						this.inStationDoctorId = response.doctor?.idUlid;
						const payload = {
							qin_id: Number(this.queueId),
							qty_type: getCurrentNursingStation(),
							token_data: { counter: this.queueSlotControl.value }
						};
						this.opdPatientListConnectorService.sendTransferQueue(payload);
					}

					this.doctorSelected.emit(response);

					return of(response);
				})
			)
			.subscribe({
				next: res => {},
				error: err => {
					const message = err.error.error.errors.map((row: any) => row.message);
					this.utilityService.displayErrorSnackbarWithMessage(message.toString());
				}
			});
	}

	override ngOnDestroy() {
		this.removeOverlayToolTip();
		super.ngOnDestroy();
	}

	inStationDoctorSelection(doctor: MatRadioChange) {
		this.inStationDoctorId = doctor.value;
	}

	generateStationCounter(visitId: string, nurseStationQueueIdUlid: string) {
		this.nurseStationWrapperService
			.getNurseStation(nurseStationQueueIdUlid)
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					this.queueCounterOptions = [];
					const stationQueues = response.stationQueues.map(queue => ({
						id: queue.id,
						value: queue.servicePointNameEng,
						thaiValue: queue.servicePointNameThai,
						data: queue
					}));
					this.queueCounterOptions.push(...stationQueues);

					this.cdr.detectChanges();
				}
			});
	}

	public getPatientProcessInfo(): string {
		return `The patient is in the process Checking by: ${this.checkInDoctor}`;
	}
}
