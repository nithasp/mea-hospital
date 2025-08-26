import { finalize, map, merge } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DIALOG_WIDTH_XL } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { RadiologyAllHttpService } from "@shared/services/local-services/http/radiology-all-http.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { LabXRayWrapperService } from "@shared/services/local-services/wrapper/lab-x-ray-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { IconComponent } from "@ui/icon/icon.component";

import { PrintStickersTubeComponent } from "../../../../lab/patient-investigation/shared/print-stickers-tube/print-stickers-tube.component";
import { PdfPopupComponent } from "../../../../radiology/shared/pdf-popup/pdf-popup.component";
import { IPatientOrderDoctor } from "../patient-order-doctor/patient-order";
import { PatientOrderDoctorComponent } from "../patient-order-doctor/patient-order-doctor.component";
import { PatientOrderNoteComponent } from "../patient-order-note/patient-order-note.component";

@Component({
	selector: "app-individual-order-tables",
	templateUrl: "./individual-order-tables.component.html",
	styleUrls: ["./individual-order-tables.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		InputRadioComponent,
		PatientOrderDoctorComponent,
		PatientOrderNoteComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class IndividualOrderTablesComponent extends BaseComponent implements OnInit, IPatientOrderDoctor {
	@Input({ required: true }) catalogId: number | string;
	@Input({ required: true }) title: string;
	@Input({ required: true }) titleIcon: string;
	@Input() titleIconSize: string = "xl";
	@Input() itemsCount: number = 0;
	@Input() mode: "add" | "edit" = "add";
	@Input() isReorder: boolean = false;
	@Input() iconColor: string = "";
	@Input() buttonColor: string = "primary";
	@Input() inputButtonColor: string = "";
	@Input() componentFrom: string = "";
	@Input() requestPrint: boolean = false;
	@Input() requestStickerPrint: boolean = false;
	@Input() showCount: boolean = true;
	@Input() on_behalf: any;
	@Input() isMasterPackage: boolean = false;
	@Input() showPrint: boolean = false;

	@Output() addNoteClicked = new EventEmitter<string>();
	@Output() addRowClicked = new EventEmitter<void>();
	@Output() deleteRowClicked = new EventEmitter<number>();
	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() usageTypeChanged = new EventEmitter<number>();
	@Output() printClicked = new EventEmitter<void>();

	@ViewChild(PatientOrderDoctorComponent) private _patientOrderDoctorComponent: IPatientOrderDoctor;

	public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public isPrintLoading: boolean = false;
	public isStickerPrintLoading: boolean = false;
	private currentRoute: string;
	readonly patientOrderTpeEnum = PatientOrderTpeEnum;

	constructor(
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private matDialog: MatDialog,
		protected labXRayService: LabXRayWrapperService,
		protected labService: LabAllHttpService,
		protected xRayService: RadiologyAllHttpService,
		private router: Router
	) {
		super();
	}

	public form(): { onBehalfControl: FormControl<boolean>; doctorControl: FormControl<string> } {
		return this._patientOrderDoctorComponent?.form();
	}

	ngOnInit(): void {
		this.currentRoute = this.router.routerState.snapshot.url;
		merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
				}
			});
		this.getEnumData();
	}

	listRadio: IRadio[];

	public getEnumData() {
		this.isLoading = true;
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_ORDER_MEDICATION_TYPES })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.listRadio = response.map(row => ({
						label: String(row.value),
						value: row.id
					}));

					this.listRadio[0].checked = true;
					this.usageTypeChangeHandler(this.listRadio[0]);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public addRow() {
		this.addRowClicked.emit();
	}

	public deleteRow(index: number) {
		this.deleteRowClicked.emit(index);
	}

	public removeCatalog() {
		this.deleteCatalogClicked.emit(this.catalogId);
	}

	public usageTypeChangeHandler(data: any) {
		this.usageTypeChanged.emit(data.value);
	}

	public print() {
		if (this.title === "radiology") {
			this.printRadiologyRequest();
		} else {
			this.printLabRequest();
		}
	}

	public printStickers() {
		this.isStickerPrintLoading = true;
		this.handleStickerPrint();
	}

	private getLabRequestByOrderNo() {
		const orderIds: number[] = this.on_behalf.value
			.map((order: any) => order.order_id)
			.filter((id: any) => id != null) as number[];
		return this.labXRayService.getLabRequestByorderNo(orderIds).pipe(
			map(response => {
				const examinationIds = response.data
					.map((examIds: { examinationId: any }) => examIds.examinationId)
					.filter((examinationId: null) => examinationId != null) as number[];
				const itemIds = response.data.map((ids: { id: any }) => ids.id).filter((ids: null) => ids != null) as number[];

				return { examinationIds, itemIds };
			})
		);
	}

	printLabRequest() {
		this.isPrintLoading = true;
		return this.getLabRequestByOrderNo()
			.pipe(finalize(() => (this.isPrintLoading = false)))
			.subscribe({
				next: ({ examinationIds, itemIds }) => {
					this.openLabPDFReview(examinationIds, itemIds);
				},
				error: error => {
					this.isPrintLoading = false;
					this.utilityService.displayErrorSnackbarWithMessage("Failed to get lab information, please try again.");
				}
			});
	}

	openLabPDFReview(idExam: any, items: any) {
		const id = idExam;
		const dialogRef = this.matDialog.open(PdfPopupComponent, {
			width: "800px",
			hasBackdrop: true,
			data: {
				getData: (item: any, lang: string) =>
					this.labService
						.getLabPDFPrintByDetailId(id, item.id, lang)
						.pipe(this.pickFirstOrUntil())
						.pipe(map((response: any) => response.data.pdf)),
				getList: () => this.labService.getLabPDFPrintByExamId(id).pipe(map((response: any) => response.data))
			}
		});

		dialogRef.afterClosed().subscribe(result => {});
	}

	handleStickerPrint(): void {
		this.getLabRequestByOrderNo()
			.pipe(finalize(() => (this.isStickerPrintLoading = false)))
			.subscribe({
				next: ({ examinationIds, itemIds }) => {
					this.openStickerTube(examinationIds);
				},
				error: error => {
					console.error("Error:", error);
					this.isStickerPrintLoading = false;
					this.utilityService.displayErrorSnackbarWithMessage("Failed to get stickers information, please try again.");
				}
			});
	}

	openStickerTube(examIds: number[]) {
		this.labService.getStickerInfoByExamIds(examIds).subscribe(response => {
			const dialogRef = this.matDialog.open<PrintStickersTubeComponent>(PrintStickersTubeComponent, {
				data: { data: response.data },
				width: DIALOG_WIDTH_XL,
				autoFocus: false
			});
			dialogRef.afterClosed().subscribe(result => {
				// Logic after closing the sticker dialog
			});
		});
	}

	printRadiologyRequest(): void {
		const orderIds: number[] = this.on_behalf.value
			.map((order: any) => order.order_id)
			.filter((id: any) => id != null) as number[];
		this.labXRayService.getRadioRequestByorderNo(orderIds).subscribe({
			next: response => {
				this.openRadiologyPDFReview(response.data[0]?.examinationId, response.data[0]?.id);
			},
			error: error => {
				console.error("Error:", error);
				this.utilityService.displayErrorSnackbarWithMessage("Failed to get radiology information, please try again.");
			}
		});
	}

	openRadiologyPDFReview(idExam: any, items: any) {
		const id = idExam;
		const item = items;
		const dialogRef = this.matDialog.open(PdfPopupComponent, {
			width: "800px",
			hasBackdrop: true,
			data: {
				getData: (item: any, lang: string) =>
					this.xRayService
						.getRadiologyPDFPrintByDetailId(id, item.id, lang)
						.pipe(this.pickFirstOrUntil())
						.pipe(map((response: any) => response.data.pdf)),
				getList: () => this.xRayService.getRadiologyPDFPrintByExamId(id).pipe(map((response: any) => response.data))
			}
		});

		dialogRef.afterClosed().subscribe(result => {
			console.log(`Dialog closed`);
		});
	}
}
