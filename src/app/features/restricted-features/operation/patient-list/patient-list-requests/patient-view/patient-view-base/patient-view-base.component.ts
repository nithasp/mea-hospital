import { CalendarEvent } from "angular-calendar";
import { finalize, map, Subject } from 'rxjs';
import { GetCompanyNameService } from "src/app/features/restricted-features/payer-type/shared/services/get-company-name.service";

import { AfterViewInit, Component, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { GetRoomSlotsPayload } from "@shared/models/payload/get-room-slots";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { CancelOrRequestComponent } from "../cancel-or-request/cancel-or-request.component";
import { RescheduleOrRequestComponent } from "../reschedule-or-request/reschedule-or-request.component";
import { ORRequestStatusEnum, ORScheduleStatusEnum } from "@shared/enums/or-request.enum";
import { ORRequestStateService } from "@shared/services/local-services/state/or-request-state.service";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ORRequestForm, ORRequestFormModel } from "@shared/models/forms/or-request.form";
import { ORRequestPayload } from "@shared/models/payload/or-request.payload";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

@Component({
	selector: "app-patient-view-base",
	templateUrl: "./patient-view-base.component.html",
	styleUrls: ["./patient-view-base.component.scss"]
})
export class PatientViewBaseComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("tabTemplate") tabTemplate: TemplateRef<any>;

	@Input() showCalendarView: boolean = true;
	@Input() showORReview: boolean = true;
	public orRequestSingleForm: FormGroup<ORRequestForm>;
	public orReviewsViewModel: ORReviewsViewModel;
	public roomSlotIsLoading: boolean = false;
	public requestId: number;
	public tabs: ITab[] = [];
	public selectedTabIndex = 0;
	public isLoading: boolean = false;
	public existingEvent: { approxTime: string; time: string; date: string }[] = [];
	public isScheduled: boolean = false;
	public isConfirmBtnVisible: boolean = false;
	public isCancelBtnVisible: boolean = false;
	public patientJourneyHistory: AutoCompleteOption<any>[] = [];
  public orReviewListAPIListener$: Subject<{ callAPI: boolean }> = new Subject<{ callAPI: boolean }>();
	public ORRequestStatusEnum = ORRequestStatusEnum;

	constructor(
		private orPatientListWrapperService: ORPatientListWrapperService,
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private router: Router,
		private sharedWrapperService: SharedWrapperService,
		private getCompanyNameService: GetCompanyNameService,
		private opdWrapperService: OpdWrapperService,
    private oRRequestStateService: ORRequestStateService,
    private fb: FormBuilder,
	) {
		super();
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.requestId = params.id;
		});

  this.activateRoute.queryParams.pipe(this.pickUntil()).subscribe(params => {
    if(params['type'] === 'scheduled'){
       this.showCalendarView  = false;
    }
  });

		this.oRRequestStateService._currentORrequest$.pipe(this.pickFirstOrUntil()).subscribe(res => {
			if (res) {
				this.orReviewsViewModel = res;
        this.orRequestSingleForm = this.fb.group<ORRequestForm>(new ORRequestForm());
        const editableFormValue:any = this.orReviewsViewModel;
        editableFormValue.co_surgeons = editableFormValue.co_surgeon_list.map((item:any) => item.co_surgeon_uuid);
        editableFormValue.anesthetists = editableFormValue.anesthetist_list.map((item:any)=> item.anesthetist_uuid);
        this.orRequestSingleForm.patchValue(ORRequestFormModel.mapFromViewModel(editableFormValue) as any);
        // @ts-ignore
        this.orRequestSingleForm.controls.room_ids.setValue(Number(this.orRequestSingleForm.controls.room_ids.value?.toString()));
				this.isConfirmBtnVisible = res.or_request_status === ORRequestStatusEnum.pending;
				this.isCancelBtnVisible =
					res.or_request_status === ORRequestStatusEnum.pending ||
					(res.or_request_status == ORRequestStatusEnum.scheduled &&
						res.schedule_status?.name !== ORScheduleStatusEnum.PENDING_CHECK_IN );
			}
		});

		this.getCompanyNameService.changeCompanyName("" + this.requestId);

		this.getRoomSlots();
		this.getEnumData();
    //this.observableOfSaveAll();
	}

	getRoomSlots() {
		this.roomSlotIsLoading = true;
		const payload = GetRoomSlotsPayload.mapFromFormModel(this.orReviewsViewModel);
		this.orPatientListWrapperService.getRoomSlots(payload).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				res.map(item => {
					let existEvent = {
						time: item.preferred_time,
						date: item.preferred_date,
						approxTime: item.approx_duration
					};
					this.existingEvent.push(existEvent);
				});
			},
			complete: () => (this.roomSlotIsLoading = false)
		});
	}

	ngAfterViewInit(): void {
		this.tabs.push(
			{
				label$: this.translocoService.selectTranslate("or_request", {}, "opd"),
				contentTemplate: this.tabTemplate
			},
			{
				label$: this.translocoService.selectTranslate("or_review", {}, "opd"),
				contentTemplate: this.tabTemplate
			}
		);
	}

	private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.OR_REQUEST_SCHEDULE_STATUS
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientJourneyHistory = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public tabChanged(event: number | string) {
		this.selectedTabIndex = +event;
	}

	public cancelOrRequest() {
		const cancelDialog = this.matDialog.open(CancelOrRequestComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH,
			data: {
				orRequestData: this.orReviewsViewModel
			}
		});

		cancelDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe((res: string) => {
				if (!res) return;

				this.isLoading = true;

				this.orPatientListWrapperService
					.cancelOrRequest(this.requestId, res)
					.pipe(
						this.pickFirstOrUntil(),
						finalize(() => (this.isLoading = false))
					)
					.subscribe({
						next: res => {
							const cancelledMessage = this.translocoService.translate("or_req_cancel_msg", {}, "operation");

							this.utilityService.showSnackBarCloseLabel(cancelledMessage);

							this.router.navigateByUrl(`/operation/operation/patient-list/request`);
						},
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
	}

	public confirmOrRequest() {
		this.isLoading = true;

		this.orPatientListWrapperService
			.confirmOrRequest(this.requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const confirmedMessage = this.translocoService.translate("or_req_confirm_msg", {}, "operation");

					this.utilityService.showSnackBarCloseLabel(confirmedMessage);

					this.router.navigateByUrl(`/operation/operation/patient-list/request`);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public rescheduleOrRequest(orRequestData: ORReviewsViewModel) {
		const rescheduleDialog = this.matDialog.open(RescheduleOrRequestComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH,
			data: {
				orRequestData
			}
		});

		rescheduleDialog
			.afterOpened()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => rescheduleDialog.componentInstance.initializeControls());

		rescheduleDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe((res: { reschedule_note: string; reschedule_to_date: string; reschedule_to_time: string }) => {
				if (!res) return;

				this.isLoading = true;

				this.orPatientListWrapperService
					.rescheduleOrRequest(this.requestId, res)
					.pipe(
						this.pickFirstOrUntil(),
						finalize(() => (this.isLoading = false))
					)
					.subscribe({
						next: res => {
							const cancelledMessage = this.translocoService.translate("or_req_reschedule_msg", {}, "operation");

							this.utilityService.showSnackBarCloseLabel(cancelledMessage);

							this.router.navigateByUrl(`/operation/operation/patient-list/request`);
						},
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
	}

	public eventUpdate(data: CalendarEvent) {
		this.rescheduleOrRequest({
			...this.orReviewsViewModel,
			preferred_date: formatLocalDateTime(data.start, "DD-MM-YYYY"),
			preferred_time: formatLocalDateTime(data.start, "HH:mm")
		});
	}

	public eventAdding(data: CalendarEvent) {
		const curEventDate = this.orReviewsViewModel.preferred_date;
		const curEventTIme = this.orReviewsViewModel.preferred_time;

		const newEventDate = formatLocalDateTime(data.start, "DD-MM-YYYY");
		const newEventTIme = formatLocalDateTime(data.start, "HH:mm");

		if (curEventDate !== newEventDate && curEventTIme !== newEventTIme) {
			this.rescheduleOrRequest({
				...this.orReviewsViewModel,
				preferred_date: formatLocalDateTime(data.start, "DD-MM-YYYY"),
				preferred_time: formatLocalDateTime(data.start, "HH:mm")
			});
		}
	}

public updateORRequestFromReview(payload: any) {
  let formData = ORRequestPayload.mapFromFormModel(payload as ORRequestFormModel);

  let finalAnesType: any[] = formData.anes_type?.length
    ? formData.anes_type.map(id => {
        return { anes_type: id };
      })
    : [];
  formData["anes_type"] = finalAnesType;
  formData["co_surgeons"] = formData.co_surgeon_list || [];
  formData["anesthetists"] = formData.anesthetist_list || [];

  this.opdWrapperService
    .updateORRequestSameVisit(payload.id, formData)
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => (this.isLoading = false))
    )
    .subscribe({
      next: response => {
        this.orReviewListAPIListener$.next({ callAPI: true });
        const message = this.translocoService.translate("OR request updated successfully", {}, "opd");
        this.utilityService.showSnackBarCloseLabel(message);
      },
      error: err => this.utilityService.displayErrorSnackbar(err)
    });
}

  public getORDataById(){
    this.orPatientListWrapperService
    .getORReviewById(this.requestId)
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => (this.isLoading = false))
    )
    .subscribe({
      next: res => {
        this.oRRequestStateService.setCurrentORrequest(res);
      },
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)

    })
  }

  public observableOfSaveAll(){

  if(!this.orRequestSingleForm.invalid){
    let formData = ORRequestPayload.mapFromFormModel(this.orRequestSingleForm.value as unknown as ORRequestFormModel);
    let finalAnesType: any[] =
    formData?.anes_type?.length
      ? formData.anes_type.map(id => ({ anes_type: id }))
      : [];

  formData["anes_type"] = finalAnesType;
  formData["co_surgeons"] = formData.co_surgeon_list || [];
  formData["anesthetists"] = formData.anesthetist_list || [];
  // @ts-ignore
  formData["or_request_type"] = formData.or_request_type.id;
   // @ts-ignore
  formData['room_ids'] = [formData.room_ids];
  this.opdWrapperService
    .updateORRequestSameVisit(Number(formData.id), formData)
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => (this.isLoading = false))
    )
    .subscribe({
      next: response => {
        this.getORDataById();
        const message = this.translocoService.translate("OR request updated successfully", {}, "opd");
        this.utilityService.showSnackBarCloseLabel(message);
      },
      error: err => this.utilityService.displayErrorSnackbar(err)
    });
    }
  }
}
