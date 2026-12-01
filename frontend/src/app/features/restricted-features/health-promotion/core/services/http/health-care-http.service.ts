import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import {
	IHealthComunityFilters,
	IHealthRewardDeliveryFilters,
	IHealthRewardFilters,
	IHealthRewardHistoryFilters,
  IHealthTeamLogFilters
} from "src/app/features/restricted-features/setting/core/interfaces/base/IFilters";

import { Injectable } from "@angular/core";
import { PDF_MIME_TYPE } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";

import { IBusinessType } from "../../interfaces/http/IBusinessType";
import { IClassRoom } from "../../interfaces/http/IClassRoom";
import { IDeliveryHistoryList } from "../../interfaces/http/IDeliveryHistoryList";
import { IDeliveryList } from "../../interfaces/http/IDeliveryList";
import { IDivision } from "../../interfaces/http/IDivision";
import { IHealthComunity } from "../../interfaces/http/IHealthComunity";
import { IHealthLibrary } from "../../interfaces/http/IHealthLibrary";
import { IHealthMissionList } from "../../interfaces/http/IHealthMissionList";
import { IHealthReward, IHealthRewardDetail } from "../../interfaces/http/IHealthReward";
import { IHealthRewardHistory } from "../../interfaces/http/IHealthRewardHistory";
import { IHealthSeasonList } from "../../interfaces/http/IHealthSeasonList";
import { ILogRegisterList } from "../../interfaces/http/ILogRegisterList";
import { IMemberLevel } from "../../interfaces/http/IMemberLevel";
import { IMissionCondition } from "../../interfaces/http/IMissionCondition";
import { IMissionRewardType } from "../../interfaces/http/IMissionRewardType";
import { IRewardCondition } from "../../interfaces/http/IRewardCondition";
import { IRewardCounty } from "../../interfaces/http/IRewardCounty";
import { IRewardDelivery } from "../../interfaces/http/IRewardDelivery";
import { ISeasonType } from "../../interfaces/http/ISeasonType";
import { ISpecialOfficer } from "../../interfaces/http/ISpecialOfficer";
import { IStatus } from "../../interfaces/http/IStatus";
import { IBase, IItems, IListData, IPageableData, ISubTableData } from "../../interfaces/IBase";
import { ICommunityHealth } from "../../interfaces/http/ICommunityHealth";
import { IDepartment } from "../../interfaces/http/IDepartment";
import { IDataFilterExcel } from "../../interfaces/http/IDataFilterExcel";
import { IFaq } from "../../interfaces/http/IFaq";
import { AddHealthMissionPayload } from "../../models/payloads/add-health-mission.payload";
import { AddHealthSeasonPayload } from "../../models/payloads/add-health-season.payload";
import {
	AddHealthRewardPayload,
	AddRedeemRewardPayload,
	EditHealthRewardPayload
} from "../../models/payloads/reward.payload";

import { ModuleHttpService } from "./module-http.service";
import { IHealthReport } from "../../interfaces/http/IHealthReport";
import { IAverageHappinessScore } from "../../interfaces/http/IAverageHappinessScore";
import { IBmi } from "../../interfaces/http/IBmi";
import { ITotalUser } from "../../interfaces/http/ITotalUser";
import { IAddManageUsers, IManageUsersList, IMemberLevelCondition, IMemberLevelDetail, IMemberLevelList } from "../../interfaces/http/ISetting";
import { ICondition } from "../../interfaces/http/ICondition";
import { FaqViewModel } from "../../views/faq.view";
import { ITeamList, ITeamLog } from "../../interfaces/http/IHealthTeam";
import { IEmployee, IEmployeeInfo } from "../../interfaces/http/IEmployee";
import { IExchangeManagement } from "../../interfaces/http/IExchangeManagement";
import { ExchangeManagementPayload } from "../../models/payloads/exchange-management.payload";
import { IEmployeeListLogs } from "../../interfaces/http/IEmployeeListLogs";

@Injectable()
export class HealthCareHttpService {
	constructor(private baseHttpService: ModuleHttpService) {}

	// Health Season Service
	getAllSeasonList(filters: IHealthComunityFilters = {}): Observable<IPageableData<IHealthSeasonList>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IHealthSeasonList>>>(
				`season/list`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getSeasonDetail(seasonId: string): Observable<IHealthComunity> {
		return this.baseHttpService
			.get<IBase<IHealthComunity>>(`season/views/${seasonId}`)
			.pipe(map(response => response.data));
	}

	saveSeason(payload: AddHealthSeasonPayload): Observable<IHealthComunity> {
		return this.baseHttpService
			.post<IBase<IHealthComunity>>(`season/add`, payload)
			.pipe(map(response => response.data));
	}

	updateSeason(payload: AddHealthSeasonPayload, seasonId: string): Observable<IHealthComunity> {
		return this.baseHttpService
			.post<IBase<IHealthComunity>>(`season/${seasonId}`, payload)
			.pipe(map(response => response.data));
	}

	updateJoinSeasonItem(payload: any, seasonId: any): Observable<IHealthComunity> {
		return this.baseHttpService
			.post<IBase<IHealthComunity>>(`joinseason/${seasonId}`, payload)
			.pipe(map(response => response.data));
	}

	deleteSeason(seasonId: string): Observable<IHealthComunity> {
		return this.baseHttpService
			.delete<IBase<IHealthComunity>>(`season/${seasonId}`)
			.pipe(map(response => response.data));
	}

	deleteJoinRewardItem(rewardId: number): Observable<IHealthComunity> {
		return this.baseHttpService
			.delete<IBase<IHealthComunity>>(`joinseasonreward/${rewardId}`)
			.pipe(map(response => response.data));
	}

	deleteJoinSeasonItem(seasonId: number): Observable<IHealthComunity> {
		return this.baseHttpService
			.delete<IBase<IHealthComunity>>(`joinseason/${seasonId}`)
			.pipe(map(response => response.data));
	}

	// Health Mission Service
	getAllMissionList(filters: IHealthComunityFilters = {}): Observable<IPageableData<IHealthMissionList>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IHealthMissionList>>>(
				`mission/list`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getMissionDetail(missionId: string): Observable<IHealthComunity> {
		return this.baseHttpService
			.get<IBase<IHealthComunity>>(`mission/view/${missionId}`)
			.pipe(map(response => response.data));
	}

	searchMission(): Observable<ISubTableData<IHealthMissionList>> {
		return this.baseHttpService
			.post<IBase<ISubTableData<IHealthMissionList>>>(`mission/search-mission`, { search: "" })
			.pipe(map(response => response.data));
	}

	searchRewardDelivery(): Observable<ISubTableData<IRewardDelivery>> {
		return this.baseHttpService
			.get<IBase<ISubTableData<IRewardDelivery>>>(`reward-delivery/search`)
			.pipe(map(response => response.data));
	}

	saveMission(payload: AddHealthMissionPayload): Observable<IHealthComunity> {
		return this.baseHttpService
			.post<IBase<IHealthComunity>>(`mission/add`, payload)
			.pipe(map(response => response.data));
	}

	updateMission(payload: AddHealthMissionPayload, missionId: string): Observable<IHealthComunity> {
		return this.baseHttpService
			.post<IBase<IHealthComunity>>(`mission/edit/${missionId}`, payload)
			.pipe(map(response => response.data));
	}

	deleteMission(missionId: string): Observable<IHealthComunity> {
		return this.baseHttpService
			.delete<IBase<IHealthComunity>>(`mission/${missionId}`)
			.pipe(map(response => response.data));
	}

	getStatusList(): Observable<IItems<IStatus>> {
		return this.baseHttpService.get<IBase<IItems<IStatus>>>(`datafilter/status`).pipe(map(response => response.data));
	}

	getMissionRewardTypeList(): Observable<IItems<IMissionRewardType>> {
		return this.baseHttpService
			.get<IBase<IItems<IMissionRewardType>>>(`datafilter/mission-rewardtype`)
			.pipe(map(response => response.data));
	}

	getBusinessTypeList(): Observable<IItems<IBusinessType>> {
		return this.baseHttpService
			.get<IBase<IItems<IBusinessType>>>(`datafilter/businesstype`)
			.pipe(map(response => response.data));
	}

	getMissionConditionList(): Observable<IItems<IMissionCondition>> {
		return this.baseHttpService
			.get<IBase<IItems<IMissionCondition>>>(`datafilter/mission`)
			.pipe(map(response => response.data));
	}

	getSeasonTypeList(): Observable<IItems<ISeasonType>> {
		return this.baseHttpService
			.get<IBase<IItems<ISeasonType>>>(`season-type/list`)
			.pipe(map(response => response.data));
	}

	getDivisionList(divisionNumber: string | number = ''): Observable<IItems<IDivision>> {
		return this.baseHttpService
			.get<IBase<IItems<IDivision>>>(`datafilter/division/?id=${divisionNumber}`)
			.pipe(map(response => response.data));
	}

	getDepartment(): Observable<IItems<IDepartment>> {
		return this.baseHttpService
			.get<IBase<IItems<IDepartment>>>(`datafilter/department`)
			.pipe(map(response => response.data));
	}

	getDataFilterExcel(): Observable<IItems<IDataFilterExcel>> {
		return this.baseHttpService
			.get<IBase<IItems<IDataFilterExcel>>>(`datafilter/excel`)
			.pipe(map(response => response.data));
	}

	getMemberLevelList(): Observable<IItems<IMemberLevel>> {
		return this.baseHttpService
			.get<IBase<IItems<IMemberLevel>>>(`datafilter/memberlevel`)
			.pipe(map(response => response.data));
	}

	getSpecialOfficerList(): Observable<IItems<ISpecialOfficer>> {
		return this.baseHttpService
			.get<IBase<IItems<ISpecialOfficer>>>(`datafilter/special`)
			.pipe(map(response => response.data));
	}

	getRewardConditionList(): Observable<IItems<IRewardCondition>> {
		return this.baseHttpService
			.get<IBase<IItems<IRewardCondition>>>(`datafilter/rewardcondition`)
			.pipe(map(response => response.data));
	}

	getLogRegisterList(seasonId: string | null): Observable<IItems<ILogRegisterList>> {
		return this.baseHttpService
			.get<IBase<IItems<ILogRegisterList>>>(`logregister/list/${seasonId}`)
			.pipe(map(response => response.data));
	}

	// health library
	getAllClassroomList(filters: IHealthComunityFilters = {}): Observable<IPageableData<IClassRoom>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IClassRoom>>>(
				`class-room/list`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getClassRoomDetail(classroomId: string) {
		return this.baseHttpService
			.get<IBase<IClassRoom>>(`class-room/view/${classroomId}`)
			.pipe(map(response => response.data));
	}

	saveClassroom(payload: any): Observable<IHealthLibrary> {
		return this.baseHttpService
			.post<IBase<IHealthLibrary>>(`class-room/add`, payload)
			.pipe(map(response => response.data));
	}

	updateClassroom(payload: any): Observable<IHealthLibrary> {
		return this.baseHttpService
			.post<IBase<IHealthLibrary>>(`class-room/edit`, payload)
			.pipe(map(response => response.data));
	}

	deleteClassroom(classroomId: string): Observable<IHealthComunity> {
		return this.baseHttpService
			.delete<IBase<IHealthComunity>>(`class-room/delete/${classroomId}`)
			.pipe(map(response => response.data));
	}

	// ---------- Health Reward -----------

	// GET list '{{local}}/v1/product/list?search_word=&page=1&per_page=10&group_by_status='
	getHealthRewardList(filters: IHealthRewardFilters = {}): Observable<IPageableData<IHealthReward>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IHealthReward>>>(
				`product/list`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	// POST add '{{local}}/v1/product/add'
	saveHealthReward(payload: AddHealthRewardPayload): Observable<IHealthReward> {
		return this.baseHttpService.post<IBase<IHealthReward>>(`product/add`, payload).pipe(map(response => response.data)); // "data": { "id": 2 }
	}

	// GET view '{{local}}/v1/product/view/2'
	getHealthRewardDetail(healthRewardId: string) {
		return this.baseHttpService
			.get<IBase<IHealthRewardDetail>>(`product/view/${healthRewardId}`)
			.pipe(map(response => response.data));
	}

	// POST edit /v1/product/edit
	updateHealthReward(payload: EditHealthRewardPayload): Observable<IHealthReward> {
		return this.baseHttpService
			.post<IBase<IHealthReward>>(`product/edit`, payload)
			.pipe(map(response => response.data)); // "data": {}
	}

	// DEL delete /v1/product/:id
	deleteHealthReward(healthRewardId: string): Observable<IHealthReward> {
		return this.baseHttpService
			.delete<IBase<IHealthReward>>(`product/${healthRewardId}`)
			.pipe(map(response => response.data)); // "data": {}
	}

	// GET history /v1/product/history/:id // TODO: check response type
	getHealthRewardHistory(healthRewardId: string) {
		return this.baseHttpService
			.get<IBase<IPageableData<IHealthRewardHistory>>>(`product/history/${healthRewardId}`)
			.pipe(map(response => response.data));
	}

	// ---------- Redeem Reward -----------

	// GET /v1/reward/county // List County Address
	getRewardCountyList(): Observable<IItems<IRewardCounty>> {
		return this.baseHttpService.get<IBase<IItems<IRewardCounty>>>(`reward/county`).pipe(map(response => response.data));
	}

	// GET /v1/reward/list?search_in=&search_word=&page=1&per_page=10&group_by_status= // List Redeem Reward
	getRewardList(filters: IHealthRewardDeliveryFilters = {}): Observable<IPageableData<IDeliveryList>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IDeliveryList>>>(
				`reward/list`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	// GET /v1/reward/list/:countyId // List Redeem Reward County
	getRewardListByCounty(countyId: string): Observable<IListData<IDeliveryList>> {
		return this.baseHttpService
			.get<IBase<IListData<IDeliveryList>>>(`reward/list/${countyId}`)
			.pipe(map(response => response.data));
	}

	// POST /v1/reward/delivery/add // Add Redeem Reward
	saveRedeemReward(payload: AddRedeemRewardPayload): Observable<any> {
		return this.baseHttpService.post<IBase<any>>(`reward/delivery/add`, payload).pipe(map(response => response.data)); // "data": {}
	}

	// PUT /v1/reward/delivery/cancel/:id // Cancel Redeem Reward // TODO: ask BE if this API should use method GET or DELETE in stead of put
	cancelDelivery(deliveryId: string): Observable<any> {
		return this.baseHttpService
			.put<IBase<any>>(`reward/delivery/cancel/${deliveryId}`, {})
			.pipe(map(response => response.data));
	}

	// GET /v1/reward/delivery?search_in=&search_word=&page=1&per_page=10&group_by_status= // List Redeem Reward History
	getDeliveryList(filters: IHealthRewardHistoryFilters = {}): Observable<IPageableData<IDeliveryHistoryList>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IDeliveryHistoryList>>>(
				`reward/delivery`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	// GET /v1/reward/delivery/view/:id // View Redeem Reward History
	getDeliveryDetail(deliveryId: string) {
		return this.baseHttpService
			.get<IBase<IDeliveryHistoryList>>(`reward/delivery/view/${deliveryId}`)
			.pipe(map(response => response.data));
	}

	// GET /v1/reward/delivery/pdf/:id // Generate PDF Redeem Reward
  getDeliveryPdf(id: string): Observable<IItems<any>> {
    return this.baseHttpService.get<IBase<IItems<any>>>(`reward/delivery/pdf/${id}`).pipe(map(response => response.data));
  }

	// ---------- Community Health -----------

	getEmployeeReport(filters: IHealthComunityFilters = {}): Observable<IPageableData<ICommunityHealth>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ICommunityHealth>>>(
				`employee-report/list`,
				ErrorHandlerEnum.SOCIAL_WORK_COMMUNITY_REPORT_COMMUNITY_HEALTH,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

  getEmployeeReportLogs(filters: any = {}): Observable<IPageableData<IEmployeeListLogs>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IEmployeeListLogs>>>(
				`employee-report/list/logs`,
				ErrorHandlerEnum.HEALTH_PROMOTION_COMMUNITY_REPORT_ACCESS,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getViewExercise(employeeId: string | null): Observable<IHealthComunity> {
		return this.baseHttpService
			.get<IBase<IHealthComunity>>(`employee-report/view-exercise/${employeeId}`)
			.pipe(map(response => response.data));
	}

	getViewHealth(employeeId: string | null): Observable<IHealthComunity> {
		return this.baseHttpService
			.get<IBase<IHealthComunity>>(`employee-report/view-health/${employeeId}`)
			.pipe(map(response => response.data));
	}

	getViewRedeemReward(employeeId: string | null): Observable<IHealthComunity> {
		return this.baseHttpService
			.get<IBase<IHealthComunity>>(`employee-report/view-redeem-reward/${employeeId}`)
			.pipe(map(response => response.data));
	}

	exportEmployeeReport(payload: IHealthReport): Observable<any> {
		return this.baseHttpService
			.post<IBase<IHealthReport>>(`employee-report/export`, payload)
			.pipe(map(response => response.data));
	}

	getFaq(filters: IHealthComunityFilters = {}): Observable<IPageableData<IFaq>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IFaq>>>(`faq/list`, ErrorHandlerEnum.SOCIAL_WORK_MEA_CHAT_BOT, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getFaqDetail(faqId: string | number) : Observable<IFaq> {
		return this.baseHttpService.get<IBase<IFaq>>(`faq/view/${faqId}`).pipe(map(response => response.data));
	}

	addFaq(payload: any): Observable<IHealthLibrary> {
		return this.baseHttpService.post<IBase<IHealthLibrary>>(`faq/add`, payload).pipe(map(response => response.data));
	}

	updateFaq(payload: any): Observable<IHealthLibrary> {
		return this.baseHttpService.post<IBase<IHealthLibrary>>(`faq/edit`, payload).pipe(map(response => response.data));
	}

	deleteFaq(seasonId: string): Observable<IHealthComunity> {
		return this.baseHttpService.delete<IBase<IHealthComunity>>(`faq/${seasonId}`).pipe(map(response => response.data));
	}

	// ---------- Dashboard -----------
	getWalkMission(date: string): Observable<any> {
		return this.baseHttpService
			.get<IBase<IHealthComunity>>(`dashboard/walk/?date=${date}`)
			.pipe(map(response => response.data));
	}

	getHealthyScore(date: string): Observable<any> {
		return this.baseHttpService
			.get<IBase<any>>(`dashboard/healthy-score/?date=${date}`)
			.pipe(map(response => response.data));
	}

	getTopFiveSeason(): Observable<any> {
		return this.baseHttpService
			.get<IBase<any>>(`dashboard/top-five-season`)
			.pipe(map(response => response.data));
	}

	getTotalUser(): Observable<any> {
		return this.baseHttpService.get<IBase<any>>(`dashboard/total-user`).pipe(map(response => response.data));
	}

	getAverageHappinessScore(): Observable<any> {
		return this.baseHttpService
			.get<IBase<any>>(`dashboard/avg-happiness-score`)
			.pipe(map(response => response.data));
	}

	getBmi(): Observable<any> {
		return this.baseHttpService.get<IBase<any>>(`dashboard/avg-bmi-overweight`).pipe(map(response => response.data));
	}

	// ---------- Healthcare Center Setting -----------

	getSettingMemberLevelList(filters: IHealthComunityFilters = {}): Observable<IPageableData<IMemberLevelList>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IMemberLevelList>>>(
				`setting/level`,
				ErrorHandlerEnum.SOCIAL_WORK_HEALTHCARE_CENTER_SETTING_MANAGE_MEMBER_LEVEL,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

  getManageUsersList(filters: IHealthComunityFilters = {}): Observable<IPageableData<IManageUsersList>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IManageUsersList>>>(
				`setting/user`,
				ErrorHandlerEnum.SOCIAL_WORK_HEALTHCARE_CENTER_SETTING_MANAGE_USERS_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

  getSettingMemberLevelDetail(memberLevelId: string | number): Observable<IMemberLevelCondition> {
		return this.baseHttpService.get<IBase<IMemberLevelCondition>>(`setting/level/${memberLevelId}`).pipe(map(response => response.data));
	}

  getExchangeManagement(filters: IHealthComunityFilters = {}): Observable<IPageableData<IExchangeManagement>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IExchangeManagement>>>(
				`exchange-management/list`,
				ErrorHandlerEnum.SOCIAL_WORK_HEALTHCARE_CENTER_SETTING_EXCHANGE_MANAGEMENT,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

  getExchangeManagementDetail(exchangeManagementId: string | number): Observable<any> {
		return this.baseHttpService.get<IBase<any>>(`exchange-management/view/${exchangeManagementId}`).pipe(map(response => response.data));
	}

  editExchangeManagementDetail(payload: ExchangeManagementPayload): Observable<any> {
		return this.baseHttpService.post<IBase<any>>(`exchange-management/edit`, payload).pipe(map(response => response.data));
	}

	addMemberLevelMission(payload: any): Observable<any> {
		return this.baseHttpService.post<IBase<any>>(`setting/level`, payload).pipe(map(response => response.data));
	}

  deleteMemberLevelMission(missionId: string | number): Observable<any> {
		return this.baseHttpService
			.delete<IBase<any>>(`setting/level/${missionId}`)
			.pipe(map(response => response.data));
	}

	getConditionList(): Observable<IItems<ICondition>> {
		return this.baseHttpService
			.get<IBase<IItems<ICondition>>>(`condition/list`)
			.pipe(map(response => response.data));
	}

  getManageUsersDetail(manageUserId: string | number): Observable<any> {
		return this.baseHttpService.get<IBase<any>>(`setting/user/${manageUserId}`).pipe(map(response => response.data));
	}

  updateManageUsers(payload: IAddManageUsers): Observable<any> {
		return this.baseHttpService.post<IBase<any>>(`setting/user`, payload).pipe(map(response => response.data));
	}

  deleteManageUsers(manageUserId: string | number): Observable<any> {
		return this.baseHttpService
			.delete<IBase<any>>(`setting/user/${manageUserId}`)
			.pipe(map(response => response.data));
	}

  // ---------- Health Team -----------

  getTeamList(filters: IHealthComunityFilters = {}): Observable<IPageableData<ITeamList>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ITeamList>>>(
				`team/list`,
				ErrorHandlerEnum.SOCIAL_WORK_HEALTH_TEAM,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

  getTeamDetail(teamId: string | number | null): Observable<any> {
		return this.baseHttpService.get<IBase<any>>(`team/view/${teamId}`).pipe(map(response => response.data));
	}

  getTeamLog(filters: IHealthTeamLogFilters = {}): Observable<IPageableData<ITeamLog>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ITeamLog>>>(
				`logs-team/list`,
				ErrorHandlerEnum.SOCIAL_WORK_HEALTH_TEAM,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

  getEmployee(filters: IHealthComunityFilters = {}): Observable<IPageableData<IEmployeeInfo>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IEmployeeInfo>>>(
				`employee/search`,
				ErrorHandlerEnum.SOCIAL_WORK_COMMUNITY_REPORT_COMMUNITY_HEALTH,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

  addTeam(payload: any): Observable<any> {
		return this.baseHttpService.post<IBase<any>>(`team/add`, payload).pipe(map(response => response.data));
	}

  editTeam(payload: any, teamId: string | number | null): Observable<any> {
		return this.baseHttpService.post<IBase<any>>(`team/${teamId}`, payload).pipe(map(response => response.data));
	}

  deleteTeam(teamId: string | number): Observable<IHealthComunity> {
		return this.baseHttpService
			.delete<IBase<IHealthComunity>>(`team/${teamId}`)
			.pipe(map(response => response.data));
	}

  // getEmployeeReportList(filters: IHealthComunityFilters = {}): Observable<IPageableData<any>> {
	// 	return this.baseHttpService
	// 		.getWrapper<IBase<IPageableData<any>>>(
	// 			`employee-report/list`,
	// 			ErrorHandlerEnum.HEALTH_PROMOTION_COMMUNITY_REPORT_ACCESS,
	// 			setFilter(filters)
	// 		)
	// 		.pipe(map(response => response.data));
	// }
}
