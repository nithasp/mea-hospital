import { catchError, finalize, of, switchMap, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { formatTimeSecond, parseDate } from "@shared/functions";
import {
	anestheticTechnique,
	armSupports,
	bloodTransfusion,
	bloodTransfusionRadio,
	bodySupports,
	CascadeSelectedValue,
	correctRadio,
	cultures,
	drains,
	drainsRadio,
	equipment,
	esuSkinBurn,
	getDefaultOperationNurseIntraopForm,
	groundPadSite,
	headSupports,
	histology,
	intraOperativeXray,
	intraOperativeXrayRadio,
	irrigation,
	irrigationType,
	legSupports,
	medicationAdded,
	ngTubeRadio,
	OperationDetailNurseNotePreForm,
	OperationItemNurseNoteForm,
	OperationNurseIntraopForm,
	orTable,
	otherIntraOperativeXray,
	packing,
	patientReceivedFrom,
	patientTransferredTo,
	performTime,
	prepSiteSkinCondition,
	prepSolutionPaint,
	prepSolutionScrub,
	respiratoryStatus,
	setOperationNurseIntraopForm,
	shaveInOr,
	site,
	specimentsDetail,
	surgicalPosition,
	totalFluid,
	tourniquet,
	urinaryCatheterRadio
} from "@shared/models/forms/operation-nurse-note.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { formatLocalDateTime } from "@shared/functions/date.functions";

@Component({
	selector: "app-nurse-note",
	templateUrl: "./nurse-note.component.html",
	styleUrls: ["./nurse-note.component.scss"]
})
export class NurseNoteComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("intraOperationTemplate") private _intraOperationTemplateRef: TemplateRef<any>;
	@ViewChild("preOperationTemplate") private _preOperationTemplateRef: TemplateRef<any>;

	public preOperationTemplateRef: TemplateRef<any>;
	public intraOperationTemplateRef: TemplateRef<any>;

	public uploadDocumentEnum = UploadDocumentEnum;
	public isDuplicateCreate: boolean = true;
	public baseInfoFormControl: FormGroup<OperationItemNurseNoteForm>;
	public detailPreInfoFormControl: FormGroup<OperationDetailNurseNotePreForm>;
	isLoading = true;
	public preId: number | null = null;
	public nurseIntraopFormControl: FormGroup<OperationNurseIntraopForm>;

	public postDiagnosisCascadeSelect: CascadeSelectedValue;
	public preDiagnosisCascadeSelect: CascadeSelectedValue;

	public medicalCodeParent: any;
	public medicalCodeChlid: any;

	public nurseIntraId: number | null = null;

	noneData = [
		{
			value: "None",
			label: "None",
			checked: false
		}
	];
	booleanData = [
		{
			value: false,
			label: "No",
			checked: false
		},
		{
			value: true,
			label: "Yes",
			checked: false
		}
	];
	patientReceivedData = [
		{
			value: "OPD",
			label: "OPD",
			checked: true
		},
		{
			value: "WR",
			label: "WR",
			checked: false
		},
		{
			value: "Ward",
			label: "Ward",
			checked: false
		},
		{
			value: "ICU",
			label: "ICU",
			checked: false
		},
		{
			value: "Other",
			label: "Other",
			checked: false
		}
	];
	consciousnessdData = [
		{
			value: "Awake",
			label: "Awake/Oriented",
			checked: false
		},
		{
			value: "Calm",
			label: "Calm/Relaxed",
			checked: false
		},
		{
			value: "Sedated",
			label: "Sedated",
			checked: false
		},
		{
			value: "Confused",
			label: "Confused",
			checked: false
		},
		{
			value: "Unresponsive",
			label: "Unresponsive",
			checked: false
		}
	];
	respiratoryStatusData = [
		{
			value: "Normal",
			label: "Normal",
			checked: false
		},
		{
			value: "Tracheostomy",
			label: "Tracheostomy",
			checked: false
		},
		{
			value: "Distress",
			label: "Distress",
			checked: false
		},
		{
			value: "Ambu Bag",
			label: "Ambu Bag",
			checked: false
		},
		{
			value: "Oxygen",
			label: "Oxygen",
			checked: false
		},
		{
			value: "Other",
			label: "Other",
			checked: false
		}
	];

	public requestId: number;
	public tabs: ITab[] = [];
	public selectedTabIndex = 0;

	public patientReceivedFrom = patientReceivedFrom;
	public patientTransferredTo = patientTransferredTo;
	public anestheticTechnique = anestheticTechnique;
	public shaveInOr = shaveInOr;
	public esuSkinBurn = esuSkinBurn;
	public tourniquet = tourniquet;
	public irrigation = irrigation;
	public medicationAdded = medicationAdded;
	public site = site;
	public performTime = performTime;
	public irrigationType = irrigationType;
	public urinaryCatheterRadio = urinaryCatheterRadio;
	public ngTubeRadio = ngTubeRadio;
	public packing = packing;
	public histology = histology;
	public cultures = cultures;
	public otherIntraOperativeXray = otherIntraOperativeXray;
	public intraOperativeXrayRadio = intraOperativeXrayRadio;
	public bloodTransfusionRadio = bloodTransfusionRadio;
	public drainsRadio = drainsRadio;
	public drains = drains;
	public bloodTransfusion = bloodTransfusion;
	public correctRadio = correctRadio;
	public specimentsDetail = specimentsDetail;
	public intraOperativeXray = intraOperativeXray;
	public prepSiteSkinCondition = prepSiteSkinCondition;
	public prepSolutionScrub = prepSolutionScrub;
	public prepSolutionPaint = prepSolutionPaint;
	public surgicalPosition = surgicalPosition;
	public orTable = orTable;
	public headSupports = headSupports;
	public armSupports = armSupports;
	public bodySupports = bodySupports;
	public legSupports = legSupports;
	public equipment = equipment;
	public groundPadSite = groundPadSite;
	public totalFluid = totalFluid;
	public respiratoryStatus = respiratoryStatus;
	public preUpdateAt: any;
  public preUpdatedByName: any;
	public intraUpdateAt: any;
  public intraUpdatedByName: any;
	public preFiles: any = [];
	public intraFiles: any = [];
	public postFiles: any = [];

	constructor(
		private fb: FormBuilder,
		private catalogWrapperService: SharedWrapperService,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private utilityService: UtilityService,
		private cdr: ChangeDetectorRef,
		private activateRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.requestId = params.id;
		});

		this.medicalCodeParent = (filter: ICommonFiltersV2 | any) => {
			return this.catalogWrapperService.getAuoCompleteMedicalCodeParentName(filter).pipe(
				tap(() => {
				})
			);
		};
		this.medicalCodeChlid = (filter: ICommonFiltersV2 | any) => {
			return this.catalogWrapperService.getAuoCompleteMedicalCodeChildListName(filter).pipe(
				tap(() => {
				})
			);
		};

		this.initializeForm();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.updateTabs();
		}, TABLE_LOAD_DELAY);
	}

	updateTabs(): void {
		this.intraOperationTemplateRef = this._intraOperationTemplateRef;
		this.preOperationTemplateRef = this._preOperationTemplateRef;

		const tempTabs: ITab[] = [{ label$: of("Pre-op"), contentTemplate: this.preOperationTemplateRef }];
		tempTabs.push({ label$: of("Intra-op"), contentTemplate: this.intraOperationTemplateRef });

		this.tabs = tempTabs;
		this.cdr.detectChanges();
	}

	private initializeForm(): void {
		this.orPatientListWrapperService
			.getUploadOrRequest(this.requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: (response: any) => {
					if (response.images_obj.length > 0) {
						response.images_obj.map((img: any) => {
							if (img.module === "nurse") {
								if (img.type === "pre_op") this.preFiles.push(img);
								if (img.type === "intra_op") this.intraFiles.push(img);
							}
						});
					}
					this.baseInfoFormControl = this.fb.group({
						pre_files: new FormControl(this.preFiles),
						intra_files: new FormControl(this.intraFiles)
					});
				},
				error: (err: any) => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});

		this.orPatientListWrapperService
			.getInfoNurseNotePreOp(this.requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (response.id) this.preId = response.id;
					let time12 = null;
					if (response.npo_time) {
						const time24 = "09:00:00";
						time12 = this.convertTime24to12(response.npo_time);
					}

					let bp = null;
					let pr = null;
					let temp = null;
					let rr = null;
					let sat = null;
					let height = null;
					let spo2 = null;
					let note = null;
					let date_time = null;
					let custom_fields = null;

					if (response.vital_sign) {
						bp = response.vital_sign[0].bp;
						pr = response.vital_sign[0].pr;
						temp = response.vital_sign[0].temp;
						rr = response.vital_sign[0].rr;
						sat = response.vital_sign[0].sat;
						height = response.vital_sign[0].height;
						spo2 = response.vital_sign[0].spo2;
						note = response.vital_sign[0].note;
						date_time = response.vital_sign[0].date_time;
						custom_fields = response.vital_sign[0].custom_fields;
					}

					this.detailPreInfoFormControl = this.fb.group({
						or_request_id: new FormControl(+this.requestId),
						patient_uuid: new FormControl(response.patient_uuid),
						visit_uuid: new FormControl(response.visit_uuid),
						consent_signed: new FormControl(response.consent_signed),
						npo: new FormControl(response.npo),
						npo_date: new FormControl(response.npo_date || null),
						npo_time: new FormControl(time12),
						pre_medication: new FormControl(response.pre_medication),
						allergy: new FormControl(response.allergy),
						allergy_description: new FormControl(response.allergy_description),
						consciousness: new FormControl(response.consciousness),
						respiratory_status: new FormControl(response.respiratory_status),
						oxygen: new FormControl(response.oxygen),
						oxygen_via: new FormControl(response.oxygen_via),
						other_status_description: new FormControl(response.other_status_description),
						limitation: new FormControl(response.limitation),
						visual_description: new FormControl(response.visual_description),
						auditory_description: new FormControl(response.auditory_description),
						mobility_description: new FormControl(response.mobility_description),
						loss_of_limbs_description: new FormControl(response.loss_of_limbs_description),
						prosthesis_description: new FormControl(response.prosthesis_description),
						speech_description: new FormControl(response.speech_description),
						other_description: new FormControl(response.other_description),
						on_arrival_to_or: new FormControl(response.on_arrival_to_or),
						ng_tube_description: new FormControl(response.ng_tube_description),
						foleys_catheter_urine_volume: new FormControl(response.foleys_catheter_urine_volume),
						foleys_catheter_urine_color: new FormControl(response.foleys_catheter_urine_color),
						chest_tube_volume: new FormControl(response.chest_tube_volume),
						chest_tube_color: new FormControl(response.chest_tube_color),
						drain_volume: new FormControl(response.drain_volume),
						drain_color: new FormControl(response.drain_color),
						iv_infusion_type1: new FormControl(response.iv_infusion_type1),
						iv_infusion_rate1: new FormControl(response.iv_infusion_rate1),
						iv_infusion_type2: new FormControl(response.iv_infusion_type2),
						iv_infusion_rate2: new FormControl(response.iv_infusion_rate2),
						iv_infusion_type3: new FormControl(response.iv_infusion_type3),
						iv_infusion_rate3: new FormControl(response.iv_infusion_rate3),
						done_by: new FormControl(response.done_by),
						done_time: new FormControl(response.done_time),
						note: new FormControl(response.note),
						vital_sign: new FormControl(response.vital_sign),
						vital_bp: new FormControl(bp),
						vital_pr: new FormControl(pr),
						vital_temp: new FormControl(temp),
						vital_rr: new FormControl(rr),
						vital_o2_sat: new FormControl(sat),
						vital_height: new FormControl(height),
						vital_spo2: new FormControl(spo2),
						vital_note: new FormControl(note),
						vital_date_time: new FormControl(date_time),
						vital_custom_fields: new FormControl(custom_fields),
						limitation_visual: new FormControl<boolean>(response.limitation_visual),
						limitation_auditory: new FormControl<boolean>(response.limitation_auditory),
						limitation_mobility: new FormControl<boolean>(response.limitation_mobility),
						limitation_loss_of_limb: new FormControl<boolean>(response.limitation_loss_of_limb),
						limitation_prosthesis: new FormControl<boolean>(response.limitation_prosthesis),
						limitation_speech: new FormControl<boolean>(response.limitation_speech),
						limitation_other: new FormControl<boolean>(response.limitation_other),
						on_arrival_to_or_ng_tube: new FormControl<boolean>(response.on_arrival_to_or_ng_tube),
						on_arrival_to_or_foleys_catheter: new FormControl<boolean>(response.on_arrival_to_or_foleys_catheter),
						on_arrival_to_or_chest_tube: new FormControl<boolean>(response.on_arrival_to_or_chest_tube),
						on_arrival_to_or_drain: new FormControl<boolean>(response.on_arrival_to_or_drain),
						on_arrival_to_or_other: new FormControl<boolean>(response.on_arrival_to_or_other),
						on_arrival_to_or_cvp_line: new FormControl<boolean>(response.on_arrival_to_or_cvp_line),
						on_arrival_to_or_art_line: new FormControl<boolean>(response.on_arrival_to_or_art_line),
						on_arrival_to_or_iv_infusion: new FormControl<boolean>(response.on_arrival_to_or_iv_infusion),
						on_arrival_to_or_other_description: new FormControl<string>(response.on_arrival_to_or_other_description)
					});

					this.preUpdateAt = response.updated_at ? formatLocalDateTime(response.updated_at, "DD-MM-YYYY, hh:mm a") : "";
          this.preUpdatedByName = response.updated_by_name;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});

		this.postDiagnosisCascadeSelect = {
			parent: null,
			child: []
		};

		this.preDiagnosisCascadeSelect = {
			parent: null,
			child: []
		};

		this.orPatientListWrapperService.getInfoNurseNoteIntraOp(this.requestId).pipe(this.pickFirstOrUntil()).subscribe({
			next: response => this.handleGetNurseInfoResponse(response),
			error: (err: { error: { data: string | undefined } }) => this.handleNurseInfoErrorResponse(err),
			complete: () => {
				this.cdr.detectChanges();
			}
		});
	}

	onSave() {
		let payload: any[] = [];

		const upload = this.baseInfoFormControl.getRawValue();
		upload.intra_files.map((item: any) => payload.push(item.id));
		upload.pre_files.map((item: any) => payload.push(item.id));

		this.orPatientListWrapperService
			.uploadMutipleOrRequest(
				this.requestId,
				Array.from(new Set(payload)).filter(item => item !== undefined)
			)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.utilityService.showSnackBarCloseLabel("Upload Added Successfully");
					this.initializeForm();
				},
				error: (err: { error: { data: string | undefined } }) =>
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public tabChanged(event: number | string) {
		this.selectedTabIndex = +event;
	}

	onSaveForm() {
		const npoTimeValue = this.detailPreInfoFormControl.controls.npo_time.value;
		if (npoTimeValue !== null) {
			this.detailPreInfoFormControl.controls.npo_time.setValue(formatTimeSecond(npoTimeValue));
		} else {
			this.detailPreInfoFormControl.controls.npo_time.setValue(null);
		}

		const doneTimeValue = this.detailPreInfoFormControl.controls.done_time.value;
		if (doneTimeValue !== null) {
			this.detailPreInfoFormControl.controls.done_time.setValue(formatTimeSecond(doneTimeValue));
		} else {
			this.detailPreInfoFormControl.controls.done_time.setValue(null);
		}

		let npoDateValue = "";
		if (this.detailPreInfoFormControl.controls.npo_date.value) {
			npoDateValue = parseDate(this.detailPreInfoFormControl.controls.npo_date.value, "YYYY-MM-DD");
		}
		this.detailPreInfoFormControl.controls.npo_date.setValue(npoDateValue);

		this.detailPreInfoFormControl.controls.vital_sign.setValue([
			{
				bp: this.detailPreInfoFormControl.controls.vital_bp.value,
				pr: this.detailPreInfoFormControl.controls.vital_pr.value,
				temp: this.detailPreInfoFormControl.controls.vital_temp.value,
				rr: this.detailPreInfoFormControl.controls.vital_rr.value,
				o2_sat: this.detailPreInfoFormControl.controls.vital_o2_sat.value,
				height: this.detailPreInfoFormControl.controls.vital_height.value,
				spo2: this.detailPreInfoFormControl.controls.vital_spo2.value,
				note: this.detailPreInfoFormControl.controls.vital_note.value,
				date_time: this.detailPreInfoFormControl.controls.vital_date_time.value,
				custom_fields: this.detailPreInfoFormControl.controls.vital_custom_fields.value
			}
		]);

		if (!this.preId) {
			this.orPatientListWrapperService
				.addInfoNurseNotePreOp(this.detailPreInfoFormControl.value)
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: data => {
						this.preId = data.id;
						this.utilityService.showSnackBarCloseLabel("Pre-op Added Successfully");
						this.initializeForm();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			this.orPatientListWrapperService
				.updateInfoNurseNotePreOp(+this.preId, this.detailPreInfoFormControl.value)
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: data => {
						this.utilityService.showSnackBarCloseLabel("Pre-op Updated Successfully");
						this.initializeForm();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		}

		this.saveNurseIntraop();

		console.log("this.detailPreInfoFormControl : ", this.detailPreInfoFormControl.value);
	}

	convertTime24to12(time24: string): string {
		if (!time24) return ""; // Return an empty string or handle as needed

		const date = new Date(`2021-01-01T${time24}Z`);

		const time12 = date.toLocaleTimeString("en-US", {
			hour: "2-digit",
			minute: "2-digit",
			hour12: true
		});

		return time12;
	}

	saveNurseIntraop() {
		// TODO refactor
		if (
			this.nurseIntraopFormControl.controls.first_perform_time_on.value != null &&
			this.nurseIntraopFormControl.controls.first_perform_time_on.value !== ""
		)
			this.nurseIntraopFormControl.controls.first_perform_time_on.setValue(
				this.nurseIntraopFormControl.controls.first_perform_time_on.value + ":00"
			);
		if (
			this.nurseIntraopFormControl.controls.first_perform_time_off.value != null &&
			this.nurseIntraopFormControl.controls.first_perform_time_off.value !== ""
		)
			this.nurseIntraopFormControl.controls.first_perform_time_off.setValue(
				this.nurseIntraopFormControl.controls.first_perform_time_off.value + ":00"
			);

		if (
			this.nurseIntraopFormControl.controls.second_perform_time_on.value != null &&
			this.nurseIntraopFormControl.controls.second_perform_time_on.value !== ""
		)
			this.nurseIntraopFormControl.controls.second_perform_time_on.setValue(
				this.nurseIntraopFormControl.controls.second_perform_time_on.value + ":00"
			);
		if (
			this.nurseIntraopFormControl.controls.second_perform_time_off.value != null &&
			this.nurseIntraopFormControl.controls.second_perform_time_off.value !== ""
		)
			this.nurseIntraopFormControl.controls.second_perform_time_off.setValue(
				this.nurseIntraopFormControl.controls.second_perform_time_off.value + ":00"
			);

		if (
			this.nurseIntraopFormControl.controls.third_perform_time_on.value != null &&
			this.nurseIntraopFormControl.controls.third_perform_time_on.value !== ""
		)
			this.nurseIntraopFormControl.controls.third_perform_time_on.setValue(
				this.nurseIntraopFormControl.controls.third_perform_time_on.value + ":00"
			);
		if (
			this.nurseIntraopFormControl.controls.third_perform_time_off.value != null &&
			this.nurseIntraopFormControl.controls.third_perform_time_off.value !== ""
		)
			this.nurseIntraopFormControl.controls.third_perform_time_off.setValue(
				this.nurseIntraopFormControl.controls.third_perform_time_off.value + ":00"
			);

		if (
			this.nurseIntraopFormControl.controls.fourth_perform_time_on.value != null &&
			this.nurseIntraopFormControl.controls.fourth_perform_time_on.value !== ""
		)
			this.nurseIntraopFormControl.controls.fourth_perform_time_on.setValue(
				this.nurseIntraopFormControl.controls.fourth_perform_time_on.value + ":00"
			);
		if (
			this.nurseIntraopFormControl.controls.fourth_perform_time_off.value != null &&
			this.nurseIntraopFormControl.controls.fourth_perform_time_off.value !== ""
		)
			this.nurseIntraopFormControl.controls.fourth_perform_time_off.setValue(
				this.nurseIntraopFormControl.controls.fourth_perform_time_off.value + ":00"
			);

		if (this.nurseIntraId != null) {
			this.orPatientListWrapperService
				.updateInfoNurseNoteIntraOp(this.nurseIntraId, this.nurseIntraopFormControl.value)
				.pipe(
					catchError((err: { error: { data: string | undefined } }) => of(err)),
					switchMap(() => this.orPatientListWrapperService.getInfoNurseNoteIntraOp(this.requestId))
				)
				.subscribe({
					next: response => this.handleGetNurseInfoResponseAfterUpdate(response),
					error: (err: { error: { data: string | undefined } }) => this.handleNurseInfoErrorResponse(err)
				});
		} else {
			this.orPatientListWrapperService
				.addInfoNurseNoteIntraOp(this.nurseIntraopFormControl.value)
				.pipe(
					catchError((err: { error: { data: string | undefined } }) => of(err)),
					switchMap(() => this.orPatientListWrapperService.getInfoNurseNoteIntraOp(this.requestId))
				)
				.subscribe({
					next: response => this.handleGetNurseInfoResponseAfterCreate(response),
					error: (err: { error: { data: string | undefined } }) => this.handleNurseInfoErrorResponse(err)
				});
		}
	}

	private removeMilliseconds(response: any) {
		if (response.first_perform_time_on != null && response.first_perform_time_on != "")
			response.first_perform_time_on = response.first_perform_time_on.split(":").slice(0, 2).join(":");
		if (response.first_perform_time_off != null && response.first_perform_time_off != "")
			response.first_perform_time_off = response.first_perform_time_off.split(":").slice(0, 2).join(":");

		if (response.second_perform_time_on != null && response.second_perform_time_on != "")
			response.second_perform_time_on = response.second_perform_time_on.split(":").slice(0, 2).join(":");
		if (response.second_perform_time_off != null && response.second_perform_time_off != "")
			response.second_perform_time_off = response.second_perform_time_off.split(":").slice(0, 2).join(":");

		if (response.third_perform_time_on != null && response.third_perform_time_on != "")
			response.third_perform_time_on = response.third_perform_time_on.split(":").slice(0, 2).join(":");
		if (response.third_perform_time_off != null && response.third_perform_time_off != "")
			response.third_perform_time_off = response.third_perform_time_off.split(":").slice(0, 2).join(":");

		if (response.fourth_perform_time_on != null && response.fourth_perform_time_on != "")
			response.fourth_perform_time_on = response.fourth_perform_time_on.split(":").slice(0, 2).join(":");
		if (response.fourth_perform_time_off != null && response.fourth_perform_time_off != "")
			response.fourth_perform_time_off = response.fourth_perform_time_off.split(":").slice(0, 2).join(":");
	}

	private handleGetNurseInfoResponse = (response: any) => {
		if (response != null && response.id) {
			this.nurseIntraId = response.id;

      this.intraUpdateAt = response.updated_at ? formatLocalDateTime(response.updated_at, "DD-MM-YYYY, hh:mm a") : "";
      this.intraUpdatedByName = response.updated_by_name;

			this.removeMilliseconds(response);

			if (response.post_diagnosis !== null && response.post_diagnosis !== "") {
				this.postDiagnosisCascadeSelect = JSON.parse(response.post_diagnosis) as CascadeSelectedValue;
				// this.cdr.detectChanges();
			}
			if (response.pre_operative_diagnosis !== null && response.pre_operative_diagnosis !== "") {
				this.preDiagnosisCascadeSelect = JSON.parse(response.pre_operative_diagnosis) as CascadeSelectedValue;
				// this.cdr.detectChanges();
			}

			// TODO add or_request_id to Java Spring response then remove this.requestId from parameter
			this.nurseIntraopFormControl = this.fb.group(setOperationNurseIntraopForm(response, this.requestId));
		} else {
			this.nurseIntraopFormControl = this.fb.group(getDefaultOperationNurseIntraopForm(this.requestId));
		}
	};

	private handleGetNurseInfoResponseAfterUpdate = (response: any) => {
		if (response != null && response.id) {
			this.removeMilliseconds(response);
			this.nurseIntraopFormControl = this.fb.group(setOperationNurseIntraopForm(response, this.requestId));
			this.utilityService.showSnackBarCloseLabel("Nurse Intra-Operations is updated successfully.");
		}
	};

	private handleGetNurseInfoResponseAfterCreate = (response: any) => {
		if (response != null && response.id) {
			this.removeMilliseconds(response);
			this.nurseIntraopFormControl = this.fb.group(setOperationNurseIntraopForm(response, this.requestId));
			this.utilityService.showSnackBarCloseLabel("Nurse Intra-Operations is created successfully.");
		}
	};

	private handleNurseInfoErrorResponse = (err: { error: { data: string | undefined } }) => {
		this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
	};

	getFormControl(category: string, field: string) {
		switch (category) {
			case "anestheticTechnique":
				switch (field) {
					case "GA / ET":
						return this.nurseIntraopFormControl.controls.anesthetic_technique_ga_et;
					case "GA / Mask":
						return this.nurseIntraopFormControl.controls.anesthetic_technique_ga_mask;
					case "Caudal Block":
						return this.nurseIntraopFormControl.controls.anesthetic_technique_caudal_block;
					case "Epidural":
						return this.nurseIntraopFormControl.controls.anesthetic_technique_epidural;
					case "Spinal":
						return this.nurseIntraopFormControl.controls.anesthetic_technique_spinal;
					case "Brachial Block":
						return this.nurseIntraopFormControl.controls.anesthetic_technique_brachial_block;
					case "Retrobulbar Block":
						return this.nurseIntraopFormControl.controls.anesthetic_technique_retrobulbar_block;
					case "Topical":
						return this.nurseIntraopFormControl.controls.anesthetic_technique_topical;
					case "Local":
						return this.nurseIntraopFormControl.controls.anesthetic_technique_local;
					case "Other":
						return this.nurseIntraopFormControl.controls.anesthetic_technique_other;
				}
				break;
			case "surgicalPosition":
				switch (field) {
					case "Supine":
						return this.nurseIntraopFormControl.controls.surgical_position_supine;
					case "Prone":
						return this.nurseIntraopFormControl.controls.surgical_position_prone;
					case "Jackknife":
						return this.nurseIntraopFormControl.controls.surgical_position_jackknife;
					case "Semi Fowlers":
						return this.nurseIntraopFormControl.controls.surgical_position_semi_fowlers;
					case "Lithotomy":
						return this.nurseIntraopFormControl.controls.surgical_position_lithotomy;
					case "Kidney":
						return this.nurseIntraopFormControl.controls.surgical_position_kidney;
					case "Lateral":
						return this.nurseIntraopFormControl.controls.surgical_position_lateral;
					case "Sitting":
						return this.nurseIntraopFormControl.controls.surgical_position_sitting;
					case "Other":
						return this.nurseIntraopFormControl.controls.surgical_position_other;
					case "Rt.":
						return this.nurseIntraopFormControl.controls.surgical_position_lateral_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.surgical_position_lateral_l;
				}
				break;
			case "headSupports":
				switch (field) {
					case "Pillows":
						return this.nurseIntraopFormControl.controls.head_supports_pillows;
					case "Dougnut":
						return this.nurseIntraopFormControl.controls.head_supports_dougnut;
					case "Mayfield":
						return this.nurseIntraopFormControl.controls.head_supports_mayfield;
					case "Headrest":
						return this.nurseIntraopFormControl.controls.head_supports_head_rest;
					case "Other":
						return this.nurseIntraopFormControl.controls.head_supports_other;
				}
				break;
			case "armSupports":
				switch (field) {
					case "Armboard(s)":
						return this.nurseIntraopFormControl.controls.arm_support_armboard;
					case "Handle Table":
						return this.nurseIntraopFormControl.controls.arm_support_hand_table;
					case "Kraus armrest":
						return this.nurseIntraopFormControl.controls.arm_support_kraus_armrest;
					case "Tucked at side":
						return this.nurseIntraopFormControl.controls.arm_support_tucked_at_side;
					case "Other":
						return this.nurseIntraopFormControl.controls.arm_support_other;
				}
				break;

			case "armSupports Armboard(s)":
				switch (field) {
					case "Rt.":
						return this.nurseIntraopFormControl.controls.arm_support_armboard_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.arm_support_armboard_l;
				}
				break;

			case "armSupports Handle Table":
				switch (field) {
					case "Rt.":
						return this.nurseIntraopFormControl.controls.arm_support_hand_table_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.arm_support_hand_table_l;
				}
				break;

			case "armSupports Kraus armrest":
				switch (field) {
					case "Rt.":
						return this.nurseIntraopFormControl.controls.arm_support_kraus_armrest_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.arm_support_kraus_armrest_l;
				}
				break;

			case "armSupports Tucked at side":
				switch (field) {
					case "Rt.":
						return this.nurseIntraopFormControl.controls.arm_support_tucked_at_side_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.arm_support_tucked_at_side_l;
				}
				break;

			case "bodySupports":
				switch (field) {
					case "Vac Pak":
						return this.nurseIntraopFormControl.controls.body_supports_vac_pak;
					case "Pillows":
						return this.nurseIntraopFormControl.controls.body_supports_pillows;
					case "Kidney Rests":
						return this.nurseIntraopFormControl.controls.body_supports_kidney_rests;
					case "Adhesive strap":
						return this.nurseIntraopFormControl.controls.body_supports_adhesive_strap;
					case "Auxillary Roll(s)":
						return this.nurseIntraopFormControl.controls.body_supports_auxillary_roll;
					case "Shoulder Roll(s)":
						return this.nurseIntraopFormControl.controls.body_supports_shoulder_roll;
					case "Chest Roll(s)":
						return this.nurseIntraopFormControl.controls.body_supports_chest_roll;
					case "Other":
						return this.nurseIntraopFormControl.controls.body_supports_other;
				}
				break;

			case "legSupports":
				switch (field) {
					case "Legholders":
						return this.nurseIntraopFormControl.controls.leg_foot_support_legholders;
					case "Thigh Padded":
						return this.nurseIntraopFormControl.controls.leg_foot_support_thigh_padded;
					case "Knee Padded":
						return this.nurseIntraopFormControl.controls.leg_foot_support_knee_padded;
					case "Heel Padded":
						return this.nurseIntraopFormControl.controls.leg_foot_support_heel_padded;
					case "Restraint Strap":
						return this.nurseIntraopFormControl.controls.leg_foot_support_restrain_strap;
					case "Foot Extension":
						return this.nurseIntraopFormControl.controls.leg_foot_support_foot_extension;
					case "Other":
						return this.nurseIntraopFormControl.controls.leg_foot_support_other;
				}
				break;

			case "equipment":
				switch (field) {
					case "Monopolar":
						return this.nurseIntraopFormControl.controls.equipment_monopolar;
					case "Bipolar":
						return this.nurseIntraopFormControl.controls.equipment_bipolar;
					case "Laser":
						return this.nurseIntraopFormControl.controls.equipment_laser;
					case "Thermal unit":
						return this.nurseIntraopFormControl.controls.equipment_thermal_unit;
					case "Argon":
						return this.nurseIntraopFormControl.controls.equipment_argon;
					case "Other":
						return this.nurseIntraopFormControl.controls.equipment_other;
				}
				break;

			case "groundPadSite":
				switch (field) {
					case "Calf":
						return this.nurseIntraopFormControl.controls.ground_pad_site_calf;
					case "Thigh":
						return this.nurseIntraopFormControl.controls.ground_pad_site_thigh;
					case "Buttock":
						return this.nurseIntraopFormControl.controls.ground_pad_site_buttock;
					case "Arm":
						return this.nurseIntraopFormControl.controls.ground_pad_site_arm;
					case "Other":
						return this.nurseIntraopFormControl.controls.ground_pad_site_other;
				}
				break;

			case "groundPadSite Calf":
				switch (field) {
					case "Rt.":
						return this.nurseIntraopFormControl.controls.ground_pad_site_calf_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.ground_pad_site_calf_l;
				}
				break;

			case "groundPadSite Thigh":
				switch (field) {
					case "Rt.":
						return this.nurseIntraopFormControl.controls.ground_pad_site_thigh_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.ground_pad_site_thigh_l;
				}
				break;

			case "groundPadSite Buttock":
				switch (field) {
					case "Rt.":
						return this.nurseIntraopFormControl.controls.ground_pad_site_buttock_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.ground_pad_site_bottuck_l;
				}
				break;

			case "groundPadSite Arm":
				switch (field) {
					case "Rt.":
						return this.nurseIntraopFormControl.controls.ground_pad_site_arm_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.ground_pad_site_arm_l;
				}
				break;

			case "site":
				switch (field) {
					case "Arm":
						return this.nurseIntraopFormControl.controls.site_arm;
					case "Leg":
						return this.nurseIntraopFormControl.controls.site_leg;
				}
				break;

			case "site Arm":
				switch (field) {
					case "Rt.":
						return this.nurseIntraopFormControl.controls.site_arm_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.site_arm_l;
				}
				break;

			case "site Leg":
				switch (field) {
					case "Rt.":
						return this.nurseIntraopFormControl.controls.site_leg_r;
					case "Lt.":
						return this.nurseIntraopFormControl.controls.site_leg_l;
				}
				break;

			case "site pressure":
				switch (field) {
					case "Pressure Arm":
						return this.nurseIntraopFormControl.controls.site_arm_pressure;
					case "Pressure Leg":
						return this.nurseIntraopFormControl.controls.site_leg_pressure;
				}
				break;

			case "performTime off":
				switch (field) {
					case "1":
						return this.nurseIntraopFormControl.controls.first_perform_time_off;
					case "2":
						return this.nurseIntraopFormControl.controls.second_perform_time_off;
					case "3":
						return this.nurseIntraopFormControl.controls.third_perform_time_off;
					case "4":
						return this.nurseIntraopFormControl.controls.fourth_perform_time_off;
				}
				break;

			case "performTime on":
				switch (field) {
					case "1":
						return this.nurseIntraopFormControl.controls.first_perform_time_on;
					case "2":
						return this.nurseIntraopFormControl.controls.second_perform_time_on;
					case "3":
						return this.nurseIntraopFormControl.controls.third_perform_time_on;
					case "4":
						return this.nurseIntraopFormControl.controls.fourth_perform_time_on;
				}
				break;

			case "irrigationType":
				switch (field) {
					case "NSS":
						return this.nurseIntraopFormControl.controls.irrigation_nss;
					case "Ringer":
						return this.nurseIntraopFormControl.controls.irrigation_ringer;
					case "Water":
						return this.nurseIntraopFormControl.controls.irrigation_water;
					case "Glycine":
						return this.nurseIntraopFormControl.controls.irrigation_glycine;
					case "Other #1":
						return this.nurseIntraopFormControl.controls.irrigation_other;
				}
				break;

			case "intraOperativeXray":
				switch (field) {
					case "General Radiography":
						return this.nurseIntraopFormControl.controls.general_radiography;
					case "Image intensifier Fluoroscopy":
						return this.nurseIntraopFormControl.controls.image_intensifier_fluoroscopy;
				}
				break;

			case "General Radiography":
				switch (field) {
					case "1":
						return this.nurseIntraopFormControl.controls.general_radiography_film1;
					case "2":
						return this.nurseIntraopFormControl.controls.general_radiography_film2;
				}
				break;

			case "Image intensifier Fluoroscopy":
				switch (field) {
					case "1":
						return this.nurseIntraopFormControl.controls.image_intensifier_fluoroscopy_film1;
					case "2":
						return this.nurseIntraopFormControl.controls.image_intensifier_fluoroscopy_film2;
				}
				break;

			case "specimentsDetail":
				switch (field) {
					case "Routine":
						return this.nurseIntraopFormControl.controls.specimens_routine;
					case "FS":
						return this.nurseIntraopFormControl.controls.specimens_fs;
					case "Fresh":
						return this.nurseIntraopFormControl.controls.specimens_fresh;
				}
				break;

			case "histology":
				switch (field) {
					case "1#":
						return this.nurseIntraopFormControl.controls.histology_input1;
					case "2#":
						return this.nurseIntraopFormControl.controls.histology_input2;
					case "3#":
						return this.nurseIntraopFormControl.controls.histology_input3;
					case "4#":
						return this.nurseIntraopFormControl.controls.histology_input4;
				}
				break;

			case "cultures":
				switch (field) {
					case "1#":
						return this.nurseIntraopFormControl.controls.cultures_input1;
					case "2#":
						return this.nurseIntraopFormControl.controls.cultures_input2;
					case "3#":
						return this.nurseIntraopFormControl.controls.cultures_input3;
					case "4#":
						return this.nurseIntraopFormControl.controls.cultures_input4;
				}
				break;

			case "otherIntraOperativeXray":
				switch (field) {
					case "1#":
						return this.nurseIntraopFormControl.controls.other_input1;
					case "2#":
						return this.nurseIntraopFormControl.controls.other_input2;
					case "3#":
						return this.nurseIntraopFormControl.controls.other_input3;
					case "4#":
						return this.nurseIntraopFormControl.controls.other_input4;
				}
				break;

			case "bloodTransfusion":
				switch (field) {
					case "Whole Blood":
						return this.nurseIntraopFormControl.controls.whole_blood;
					case "Packed Red Cell":
						return this.nurseIntraopFormControl.controls.packed_red_cell;
					case "FFP":
						return this.nurseIntraopFormControl.controls.ffp;
					case "Platelet":
						return this.nurseIntraopFormControl.controls.platelet;
					case "Other":
						return this.nurseIntraopFormControl.controls.other_blood;
				}
				break;

			case "bloodTransfusionGr":
				switch (field) {
					case "Whole Blood":
						return this.nurseIntraopFormControl.controls.whole_blood_gr;
					case "Packed Red Cell":
						return this.nurseIntraopFormControl.controls.packed_red_cell_gr;
					case "FFP":
						return this.nurseIntraopFormControl.controls.ffp_gr;
					case "Platelet":
						return this.nurseIntraopFormControl.controls.platelet_gr;
					case "Other":
						return this.nurseIntraopFormControl.controls.other_blood_gr;
				}
				break;

			case "bloodTransfusionVolume":
				switch (field) {
					case "Whole Blood":
						return this.nurseIntraopFormControl.controls.whole_blood_volume;
					case "Packed Red Cell":
						return this.nurseIntraopFormControl.controls.packed_red_cell_volume;
					case "FFP":
						return this.nurseIntraopFormControl.controls.ffp_volume;
					case "Platelet":
						return this.nurseIntraopFormControl.controls.platelet_volume;
					case "Other":
						return this.nurseIntraopFormControl.controls.other_blood_volume;
				}
				break;

			case "drains":
				switch (field) {
					case "Sump":
						return this.nurseIntraopFormControl.controls.drains_sump;
					case "Penrose":
						return this.nurseIntraopFormControl.controls.drains_penrose;
					case "Tube":
						return this.nurseIntraopFormControl.controls.drains_tube;
					case "Hemovac":
						return this.nurseIntraopFormControl.controls.drains_hemovac;
					case "T-Tube":
						return this.nurseIntraopFormControl.controls.drains_ttube;
					case "Jackson Pratt":
						return this.nurseIntraopFormControl.controls.drains_jackson_pratt;
					case "Chest Tube(s)":
						return this.nurseIntraopFormControl.controls.drains_chest_tube;
					case "Other":
						return this.nurseIntraopFormControl.controls.drains_other;
				}
				break;

			case "totalFluid":
				switch (field) {
					case "Total Intake in OR":
						return this.nurseIntraopFormControl.controls.total_intake_in_or;
					case "Total Urine Output in OR":
						return this.nurseIntraopFormControl.controls.total_urine_output_in_or;
					case "Total Bloody":
						return this.nurseIntraopFormControl.controls.total_blood_loss;
				}
				break;

			case "totalFluidDescription":
				switch (field) {
					case "Total Intake in OR":
						return this.nurseIntraopFormControl.controls.total_intake_in_or_description;
					case "Total Urine Output in OR":
						return this.nurseIntraopFormControl.controls.total_urine_output_in_or_description;
					case "Total Bloody":
						return this.nurseIntraopFormControl.controls.total_blood_loss_description;
				}
				break;

			case "respiratoryStatusCheckBox":
				switch (field) {
					case "Ambu bag used O2":
						return this.nurseIntraopFormControl.controls.ambu_bag_used_o2;
					case "O2 cannular":
						return this.nurseIntraopFormControl.controls.airway_o2_cannular;
					case "O2 mask":
						return this.nurseIntraopFormControl.controls.airway_o2_mask;
					case "Airway":
						return this.nurseIntraopFormControl.controls.airway;
				}
				break;

			case "respiratoryStatusInput":
				switch (field) {
					case "Ambu bag used O2":
						return this.nurseIntraopFormControl.controls.ambu_bag_used_o2_value;
					case "O2 cannular":
						return this.nurseIntraopFormControl.controls.airway_o2_cannular_value;
					case "O2 mask":
						return this.nurseIntraopFormControl.controls.airway_o2_mask_value;
				}
				break;

			case "irrigationType NSS":
				return this.nurseIntraopFormControl.controls.irrigation_nss_value;
			case "irrigationType Ringer":
				return this.nurseIntraopFormControl.controls.irrigation_ringer_value;
			case "irrigationType Water":
				return this.nurseIntraopFormControl.controls.irrigation_water_value;
			case "irrigationType Glycine":
				return this.nurseIntraopFormControl.controls.irrigation_glycine_value;
		}

		// TODO find default value
		return this.nurseIntraopFormControl.controls.whole_blood_volume;
	}

	public intakeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public intakeFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAuoCompleteMedicalCodeParentName(filter);
	};

	public intakeOptionFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public intakeOptionFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAuoCompleteMedicalCodeChildListName(filter);
	};

	public postDiagnosisSelectionChangedEvent(value: any) {
		this.nurseIntraopFormControl.controls.post_diagnosis.setValue(JSON.stringify(value.id));
	}

	public preDiagnosisSelectionChangedEvent(value: any) {
		this.nurseIntraopFormControl.controls.pre_operative_diagnosis.setValue(JSON.stringify(value.id));
	}
}
