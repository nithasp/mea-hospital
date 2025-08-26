import { Component, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { formatLocalDateTime, getCurrentDateTime, parseDate } from "@shared/functions";
import { IEmarList } from "@shared/models/interfaces/http/IEmarList";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { CalendarView } from "angular-calendar";
import moment from "moment";
import { finalize } from "rxjs";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { MatDialog } from "@angular/material/dialog";
import { DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";

@Component({
	selector: "app-emar",
	templateUrl: "./emar.component.html",
	styleUrls: ["./emar.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ipd" }]
})
export class EmarComponent extends BaseComponent implements OnInit {
	public viewDate = new Date();
	public CalendarView = CalendarView;
	public admissionStartDate:string;
	public todayDate = getCurrentDateTime();
	public isLoading: boolean;
	public pageConfig: any = {
		medication_order_item_date: {
			type: "exact",
			date: "",
		},
	};
	public emarStatusEnum : any;
	public emarListData:IEmarList[] = [];
	public emarListViewData:IEmarList[];
	public updatedAt:string;
	public updatedByName:string;
	

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private ipdRequestStateService: IPDRequestStateService,
    private sharedWrapperService: SharedWrapperService,
	private patientOrderService: PatientOrderWrapperService,
    private _opdWrapperService:OpdWrapperService,
    private matDialog: MatDialog,
	) {
		super();
		this.admissionStartDate = parseDate(this.currentIPDAdmissionDetails?.admission_date as string, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
	}

	ngOnInit() {
		this.getEnumData();
		this.emarCall();
	}

	public emarCall (){
		// const selectedDate = formatLocalDateTime(this.viewDate, "DD-MM-YYYY");
		// this.emarListViewData = this.filterByDates(selectedDate,this.emarListData);
		// this.isLoading = false;

		this.pageConfig.medication_order_item_date.date = formatLocalDateTime(this.viewDate, "DD-MM-YYYY");
		this.pageConfig.visit_uuid = this.currentIPDAdmissionDetails.visit_uuid ?? null;
		this.pageConfig.admission_number = this.currentIPDAdmissionDetails.id ?? null;
		this.emarList();
	}

	get currentIPDAdmissionDetails(): IPDDoctorPatientListViewModel {
		return this.ipdRequestStateService.currentIPDAdmission as IPDDoctorPatientListViewModel;
	}


  public getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.EMAR_STATUS })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.emarStatusEnum = res;
				}
			});
	}

	public decreaseDate(): void {
		let date = formatLocalDateTime(this.viewDate, "DD-MM-YYYY");
		let admissionDate = formatLocalDateTime(this.admissionStartDate, "DD-MM-YYYY");
		if(date !== admissionDate){
			this.viewDate = moment(this.viewDate).add(-1, "days").toDate();
			this.emarCall();
		}
	}

	public increaseDate(): void {
		let date = formatLocalDateTime(this.viewDate, "DD-MM-YYYY");
		let current = formatLocalDateTime(new Date(), "DD-MM-YYYY");
		
		if( date !== current){
			this.viewDate = moment(this.viewDate).add(1, "days").toDate();
			this.emarCall();
		}
	}

	public inputDateChanged(selectedDate: { date: Date | null; viewMode: "day" | "month" | "year" } | any) {
		if (!selectedDate.date) return;

		this.viewDate = selectedDate.date;
		this.emarCall();
	}

	public emarList(){
		this.isLoading = true;
		this.patientOrderService
		.getEmarList(this.pageConfig)
		.pipe(
			this.pickFirstOrUntil(),
			finalize(() => (this.isLoading = false))
		)
		.subscribe({
			next: res => {
				this.emarListData = res as IEmarList[] ?? [];
				this.updatedAt = formatLocalDateTime(this.emarListData[0]?.updated_at as string, "DD-MM-YYYY,HH:mm"); 
				this.updatedByName = this.emarListData[0]?.updated_by_name as string;
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	public reCall(event:any){
		if(event === 'updated') this.emarList();
	}

	public filterByDates(selectedDate:string,data:IEmarList[]){
		const formatDate = (dateString: any) => {
			const [day, month, year] = dateString.split('-');
			return new Date(`${year}-${month}-${day}`);
		};

		const filteredData = data?.filter(item => {
		if (item.start_date_time){
			const startDate = formatDate(item.start_date_time.split(' ')[0]);
			const endDate = item.end_date_time ? formatDate(item.end_date_time.split(' ')[0]) : null;
			const selected = formatDate(selectedDate);

			if (item.order_type?.name === 'Continue' && endDate) {
				return selected >= startDate && selected <= endDate;
			}

			return startDate.getTime() === selected.getTime();
		} else{
			return
		}
		});
		return filteredData;
	}
}
