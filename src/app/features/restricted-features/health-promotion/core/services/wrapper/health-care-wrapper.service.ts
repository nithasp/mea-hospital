import { map, Observable } from "rxjs";
import {
	IHealthComunityFilters,
	IHealthRewardDeliveryFilters,
	IHealthRewardFilters,
	IHealthRewardHistoryFilters,
  IHealthTeamLogFilters
} from "src/app/features/restricted-features/setting/core/interfaces/base/IFilters";

import { Injectable } from "@angular/core";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IBusinessType } from "../../interfaces/http/IBusinessType";
import { IDivision } from "../../interfaces/http/IDivision";
import { IHealthRewardHistory } from "../../interfaces/http/IHealthRewardHistory";
import { IMemberLevel } from "../../interfaces/http/IMemberLevel";
import { IMissionCondition } from "../../interfaces/http/IMissionCondition";
import { IMissionRewardType } from "../../interfaces/http/IMissionRewardType";
import { IRewardCondition } from "../../interfaces/http/IRewardCondition";
import { IRewardCounty } from "../../interfaces/http/IRewardCounty";
import { ISeasonType } from "../../interfaces/http/ISeasonType";
import { ISpecialOfficer } from "../../interfaces/http/ISpecialOfficer";
import { IStatus } from "../../interfaces/http/IStatus";
import { IItems, IListData, IPageableData, ISubTableData } from "../../interfaces/IBase";
import { IDepartment } from "../../interfaces/http/IDepartment";
import { IDataFilterExcel } from "../../interfaces/http/IDataFilterExcel";
import { AddHealthMissionPayload } from "../../models/payloads/add-health-mission.payload";
import { AddHealthSeasonPayload } from "../../models/payloads/add-health-season.payload";
import {
	AddHealthRewardPayload,
	AddRedeemRewardPayload,
	EditHealthRewardPayload
} from "../../models/payloads/reward.payload";
import { classRoomViewModel } from "../../views/classRoom.view";
import { HealthMissionDetailViewModel } from "../../views/healthMissionDetail.view";
import { HealthMissionListViewModel } from "../../views/healthMissionList.view";
import { HealthRewardDetailViewModel } from "../../views/healthRewardDetail.view";
import { HealthRewardListViewModel } from "../../views/healthRewardList.view";
import { HealthSeasonDetailViewModel } from "../../views/healthSeasonDetail.view";
import { HealthSeasonListViewModel } from "../../views/healthSeasonList.view";
import { LogRegisterListViewModel } from "../../views/logRegisterList.view";
import { RewardDeliveryViewModel } from "../../views/rewardDelivery.view";
import { rewardDeliveryHistoryViewModel } from "../../views/rewardDeliveryHistoryList.view";
import { rewardDeliveryViewModel } from "../../views/rewardDeliveryList.view";
import { communityHealthViewModel } from "../../views/communityHealth.view";
import { FaqViewModel } from "../../views/faq.view";
import { AutocompleteService } from "../base/autocomplete.service";
import { HealthCareHttpService } from "../http/health-care-http.service";
import { IHealthReport } from "../../interfaces/http/IHealthReport";
import { MemberLevelListModel } from "../../views/memberLevelList.view";
import { MemberLevelDetailModel } from "../../views/memberLevelDetail.view";
import { ICondition } from "../../interfaces/http/ICondition";
import { IBmi } from "../../interfaces/http/IBmi";
import { ManageUsersListModel } from "../../views/manageUsersList.view";
import { IAddManageUsers } from "../../interfaces/http/ISetting";
import { TeamListModel } from "../../views/teamList.view";
import { TeamLogModel } from "../../views/teamLog.view";
import { EmployeeViewModel } from "../../views/employee.view";
import { EmployeeInfoViewModel } from "../../views/employee-info.view";
import { IExchangeManagement } from "../../interfaces/http/IExchangeManagement";
import { ExchangeManagementListModel } from "../../views/exchangeManagementview";
import { ExchangeManagementPayload } from "../../models/payloads/exchange-management.payload";
import { employeeListLogsViewModel } from "../../views/employeeListLogs.view";

@Injectable()
export class HealthCareWrapperService {
	constructor(private httpService: HealthCareHttpService, private autocompleteService: AutocompleteService) {}

	// Health Season Service
	getAllSeasonList(filters: IHealthComunityFilters = {}): Observable<IPageableData<HealthSeasonListViewModel>> {
		return this.httpService.getAllSeasonList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => HealthSeasonListViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getSeasonDetail(seasonId: string): Observable<HealthSeasonDetailViewModel> {
		return this.httpService
			.getSeasonDetail(seasonId)
			.pipe(map(response => HealthSeasonDetailViewModel.mapFromHttpModel(response)));
	}

	saveSeason(payload: AddHealthSeasonPayload): Observable<any> {
		return this.httpService.saveSeason(payload).pipe(map(response => response));
	}

	updateSeason(payload: AddHealthSeasonPayload, seasonId: string): Observable<any> {
		return this.httpService.updateSeason(payload, seasonId).pipe(map(response => response));
	}

	updateJoinSeasonItem(payload: any, seasonId: any): Observable<any> {
		return this.httpService.updateJoinSeasonItem(payload, seasonId).pipe(map(response => response));
	}

	deleteSeason(seasonId: string): Observable<any> {
		return this.httpService.deleteSeason(seasonId).pipe(map(response => response));
	}

	deleteJoinRewardItem(rewardId: number): Observable<any> {
		return this.httpService.deleteJoinRewardItem(rewardId).pipe(map(response => response));
	}

	deleteJoinSeasonItem(seasonId: number): Observable<any> {
		return this.httpService.deleteJoinSeasonItem(seasonId).pipe(map(response => response));
	}

	// Health Mission Service
	getAllMissionList(filters: IHealthComunityFilters = {}): Observable<IPageableData<HealthMissionListViewModel>> {
		return this.httpService.getAllMissionList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => HealthMissionListViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getMissionDetail(missionId: string): Observable<HealthMissionDetailViewModel> {
		return this.httpService
			.getMissionDetail(missionId)
			.pipe(map(response => HealthMissionDetailViewModel.mapFromHttpModel(response)));
	}

	searchMission(): Observable<ISubTableData<HealthMissionListViewModel>> {
		return this.httpService.searchMission().pipe(
			map(response => {
				const { items, total } = response;
				const data = items.map(item => HealthMissionListViewModel.mapFromHttpModel(item));
				return { items: data, total: total };
			})
		);
	}

	searchRewardDelivery(): Observable<ISubTableData<RewardDeliveryViewModel>> {
		return this.httpService.searchRewardDelivery().pipe(
			map(response => {
				const { items, total } = response;
				const data = items.map(item => RewardDeliveryViewModel.mapFromHttpModel(item));
				return { items: data, total: total };
			})
		);
	}

	saveMission(payload: AddHealthMissionPayload): Observable<any> {
		return this.httpService.saveMission(payload).pipe(map(response => response));
	}

	updateMission(payload: AddHealthMissionPayload, missionId: string): Observable<any> {
		return this.httpService.updateMission(payload, missionId).pipe(map(response => response));
	}

	deleteMission(missionId: string): Observable<any> {
		return this.httpService.deleteMission(missionId).pipe(map(response => response));
	}

	getStatusList(): Observable<Array<AutoCompleteOption<IStatus>>> {
		return this.autocompleteService.getAutocompleteOptions<IStatus>(this.httpService.getStatusList(), item =>
			AutoCompleteOption.mapData<IStatus>(item, ["id"], ["status"])
		);
	}

	getMissionRewardTypeList(): Observable<Array<AutoCompleteOption<IMissionRewardType>>> {
		return this.autocompleteService.getAutocompleteOptions<IMissionRewardType>(
			this.httpService.getMissionRewardTypeList(),
			item => AutoCompleteOption.mapData<IMissionRewardType>(item, ["id"], ["type"])
		);
	}

	getBusinessTypeList(): Observable<Array<AutoCompleteOption<IBusinessType>>> {
		return this.autocompleteService.getAutocompleteOptions<IBusinessType>(
			this.httpService.getBusinessTypeList(),
			item => AutoCompleteOption.mapData<IBusinessType>(item, ["id"], ["business_type"])
		);
	}

	getMissionConditionList(): Observable<Array<AutoCompleteOption<IMissionCondition>>> {
		return this.autocompleteService.getAutocompleteOptions<IMissionCondition>(
			this.httpService.getMissionConditionList(),
			item => AutoCompleteOption.mapData<IMissionCondition>(item, ["mission_condition_id"], ["name"])
		);
	}

	getSeasonTypeList(): Observable<Array<AutoCompleteOption<ISeasonType>>> {
		return this.autocompleteService.getAutocompleteOptions<ISeasonType>(this.httpService.getSeasonTypeList(), item =>
			AutoCompleteOption.mapData<ISeasonType>(item, ["id"], ["name"])
		);
	}

	getDivisionList(divisionNumber: string | number = ''): Observable<Array<AutoCompleteOption<IDivision>>> {
		return this.autocompleteService.getAutocompleteOptions<IDivision>(this.httpService.getDivisionList(divisionNumber), item =>
			AutoCompleteOption.mapData<IDivision>(item, ["id"], ["division"])
		);
	}

	getDepartment(): Observable<Array<AutoCompleteOption<IDepartment>>> {
		return this.autocompleteService.getAutocompleteOptions<IDepartment>(this.httpService.getDepartment(), item =>
			AutoCompleteOption.mapData<IDepartment>(item, ["id"], ["name"])
		);
	}

	getDataFilterExcel(): Observable<Array<AutoCompleteOption<IDataFilterExcel>>> {
		return this.autocompleteService.getAutocompleteOptions<IDataFilterExcel>(
			this.httpService.getDataFilterExcel(),
			item => AutoCompleteOption.mapData<IDataFilterExcel>(item, ["id"], ["name"])
		);
	}

	getMemberLevelList(): Observable<Array<AutoCompleteOption<IMemberLevel>>> {
		return this.autocompleteService.getAutocompleteOptions<IMemberLevel>(this.httpService.getMemberLevelList(), item =>
			AutoCompleteOption.mapData<IMemberLevel>(item, ["id"], ["level"])
		);
	}

	getSpecialOfficerList(): Observable<Array<AutoCompleteOption<ISpecialOfficer>>> {
		return this.autocompleteService.getAutocompleteOptions<ISpecialOfficer>(
			this.httpService.getSpecialOfficerList(),
			item => AutoCompleteOption.mapData<ISpecialOfficer>(item, ["id"], ["position"])
		);
	}

	getRewardConditionList(): Observable<Array<AutoCompleteOption<IRewardCondition>>> {
		return this.autocompleteService.getAutocompleteOptions<IRewardCondition>(
			this.httpService.getRewardConditionList(),
			item => AutoCompleteOption.mapData<IRewardCondition>(item, ["id"], ["condition"])
		);
	}

	getLogRegisterList(seasonId: string | null): Observable<IItems<LogRegisterListViewModel>> {
		return this.httpService.getLogRegisterList(seasonId).pipe(
			map(response => {
				const { items } = response;
				const data = items.map(item => LogRegisterListViewModel.mapFromHttpModel(item));
				return { items: data };
			})
		);
	}

	// health library
	getAllClassroomList(filters: IHealthComunityFilters = {}): Observable<IPageableData<classRoomViewModel>> {
		return this.httpService.getAllClassroomList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => classRoomViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getClassRoomDetail(classRoomId: string): Observable<classRoomViewModel> {
		return this.httpService
			.getClassRoomDetail(classRoomId)
			.pipe(map(response => classRoomViewModel.mapFromHttpModel(response)));
	}

	saveClassroom(payload: any): Observable<any> {
		return this.httpService.saveClassroom(payload).pipe(map(response => response));
	}

	updateClassroom(payload: any): Observable<any> {
		return this.httpService.updateClassroom(payload).pipe(map(response => response));
	}

	deleteClassroom(classroomId: string): Observable<any> {
		return this.httpService.deleteClassroom(classroomId).pipe(map(response => response));
	}

	// ---------- Health Reward -----------

	getHealthRewardList(filters: IHealthRewardFilters = {}): Observable<IPageableData<HealthRewardListViewModel>> {
		return this.httpService.getHealthRewardList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => HealthRewardListViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	saveHealthReward(payload: AddHealthRewardPayload): Observable<any> {
		return this.httpService.saveHealthReward(payload).pipe(map(response => response));
	}

	getHealthRewardDetail(classRoomId: string): Observable<HealthRewardDetailViewModel> {
		return this.httpService
			.getHealthRewardDetail(classRoomId)
			.pipe(map(response => HealthRewardDetailViewModel.mapFromHttpModel(response)));
	}

	updateHealthReward(payload: EditHealthRewardPayload): Observable<any> {
		return this.httpService.updateHealthReward(payload).pipe(map(response => response));
	}

	deleteHealthReward(healthRewardId: string): Observable<any> {
		return this.httpService.deleteHealthReward(healthRewardId).pipe(map(response => response));
	}

	getHealthRewardHistory(healthRewardId: string): Observable<IPageableData<IHealthRewardHistory>> {
		return this.httpService.getHealthRewardHistory(healthRewardId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				// const data = items.map((item: IHealthReward) => HealthRewardListViewModel.mapFromHttpModel(item)); // TODO: Recheck response type
				const data = items.map(item => item);
				return { items: data, ...pagination };
			})
		);
	}

	// ---------- Redeem Reward -----------

	getRewardCountyList(): Observable<Array<AutoCompleteOption<IRewardCounty>>> {
		return this.autocompleteService.getAutocompleteOptions<IRewardCounty>(
			this.httpService.getRewardCountyList(),
			item => AutoCompleteOption.mapData<IRewardCounty>(item, ["id"], ["county"])
		);
	}

	getRewardList(filters: IHealthRewardDeliveryFilters = {}): Observable<IPageableData<rewardDeliveryViewModel>> {
		return this.httpService.getRewardList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => rewardDeliveryViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getRewardListByCounty(countyId: string): Observable<IListData<rewardDeliveryViewModel>> {
		return this.httpService.getRewardListByCounty(countyId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => rewardDeliveryViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	saveRedeemReward(payload: AddRedeemRewardPayload): Observable<any> {
		return this.httpService.saveRedeemReward(payload).pipe(map(response => response));
	}

	cancelDelivery(deliveryId: string): Observable<any> {
		return this.httpService.cancelDelivery(deliveryId).pipe(map(response => response));
	}

	getDeliveryList(
		filters: IHealthRewardHistoryFilters = {}
	): Observable<IPageableData<rewardDeliveryHistoryViewModel>> {
		return this.httpService.getDeliveryList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => rewardDeliveryHistoryViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getDeliveryDetail(deliveryId: string): Observable<rewardDeliveryHistoryViewModel> {
		return this.httpService
			.getDeliveryDetail(deliveryId)
			.pipe(map(response => rewardDeliveryHistoryViewModel.mapFromHttpModel(response)));
	}

	getDeliveryPdf(id: string): Observable<any> {
		return this.httpService.getDeliveryPdf(id);
	}

	// ---------- Community Health -----------

	getEmployeeReport(filters: IHealthComunityFilters = {}): Observable<IPageableData<communityHealthViewModel>> {
		return this.httpService.getEmployeeReport(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => communityHealthViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

  getEmployeeReportLogs(filters: IHealthComunityFilters = {}): Observable<IPageableData<employeeListLogsViewModel>> {
		return this.httpService.getEmployeeReportLogs(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => employeeListLogsViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getViewExercise(employeeId: string | null): Observable<any> {
		return this.httpService.getViewExercise(employeeId).pipe(map(response => response));
	}

	getViewHealth(employeeId: string | null): Observable<any> {
		return this.httpService.getViewHealth(employeeId).pipe(map(response => response));
	}

	getViewRedeemReward(employeeId: string | null): Observable<any> {
		return this.httpService.getViewRedeemReward(employeeId).pipe(map(response => response));
	}

	exportEmployeeReport(payload: IHealthReport): Observable<any> {
		return this.httpService.exportEmployeeReport(payload).pipe(map(response => response));
	}

	getFaq(filters: IHealthComunityFilters = {}): Observable<IPageableData<FaqViewModel>> {
		return this.httpService.getFaq(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => FaqViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getFaqDetail(faqId: string | number): Observable<FaqViewModel> {
		return this.httpService.getFaqDetail(faqId).pipe(map(response => FaqViewModel.mapFromHttpModel(response)));
	}

	addFaq(payload: any): Observable<any> {
		return this.httpService.addFaq(payload).pipe(map(response => response));
	}

	updateFaq(payload: any): Observable<any> {
		return this.httpService.updateFaq(payload).pipe(map(response => response));
	}

	deleteFaq(faqId: string): Observable<any> {
		return this.httpService.deleteFaq(faqId).pipe(map(response => response));
	}

	// ---------- Dashboard -----------
	getWalkMission(date: string): Observable<any> {
		return this.httpService.getWalkMission(date).pipe(map(response => response));
	}

	getHealthyScore(date: string): Observable<any> {
		return this.httpService.getHealthyScore(date).pipe(map(response => response));
	}

	getTopFiveSeason(): Observable<any> {
		return this.httpService.getTopFiveSeason().pipe(map(response => response));
	}

	getTotalUser(): Observable<any> {
		return this.httpService.getTotalUser().pipe(map(response => response));
	}

	getAverageHappinessScore(): Observable<any> {
		return this.httpService.getAverageHappinessScore().pipe(map(response => response));
	}

	getBmi(): Observable<any> {
		return this.httpService.getBmi().pipe(map(response => response));
	}

	// ---------- Healthcare Center Setting -----------

	getSettingMemberLevelList(filters: IHealthComunityFilters = {}): Observable<IPageableData<MemberLevelListModel>> {
		return this.httpService.getSettingMemberLevelList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => MemberLevelListModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getManageUsersList(filters: IHealthComunityFilters = {}): Observable<IPageableData<ManageUsersListModel>> {
		return this.httpService.getManageUsersList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => ManageUsersListModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getSettingMemberLevelDetail(memberLevelId: string | number): Observable<any> {
		return this.httpService.getSettingMemberLevelDetail(memberLevelId).pipe(map(response => response));
	}

  getExchangeManagement(filters: IHealthComunityFilters = {}): Observable<IPageableData<ExchangeManagementListModel>> {
		return this.httpService.getExchangeManagement(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => ExchangeManagementListModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

  getExchangeManagementDetail(exchangeManagementId: string | number): Observable<any> {
		return this.httpService.getExchangeManagementDetail(exchangeManagementId).pipe(map(response => response));
	}

  editExchangeManagementDetail(payload: ExchangeManagementPayload): Observable<any> {
		return this.httpService.editExchangeManagementDetail(payload).pipe(map(response => response));
	}

	addMemberLevelMission(payload: any): Observable<any> {
		return this.httpService.addMemberLevelMission(payload).pipe(map(response => response));
	}

	deleteMemberLevelMission(missionId: string | number): Observable<any> {
		return this.httpService.deleteMemberLevelMission(missionId).pipe(map(response => response));
	}

	getConditionList(): Observable<Array<AutoCompleteOption<ICondition>>> {
		return this.autocompleteService.getAutocompleteOptions<ICondition>(this.httpService.getConditionList(), item =>
			AutoCompleteOption.mapData<ICondition>(item, ["id"], ["name"])
		);
	}

	getManageUsersDetail(manageUserId: string | number): Observable<any> {
		return this.httpService.getManageUsersDetail(manageUserId).pipe(map(response => response));
	}

	updateManageUsers(payload: IAddManageUsers): Observable<any> {
		return this.httpService.updateManageUsers(payload).pipe(map(response => response));
	}

	deleteManageUsers(manageUserId: string | number): Observable<any> {
		return this.httpService.deleteManageUsers(manageUserId).pipe(map(response => response));
	}

	// ---------- Health Team -----------

	getTeamList(filters: IHealthComunityFilters = {}): Observable<IPageableData<TeamListModel>> {
		return this.httpService.getTeamList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => TeamListModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

  getTeamDetail(teamId: string | number | null): Observable<any> {
		return this.httpService.getTeamDetail(teamId).pipe(map(response => response));
	}

  getTeamLog(filters: IHealthTeamLogFilters = {}): Observable<IPageableData<TeamLogModel>> {
		return this.httpService.getTeamLog(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => TeamLogModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

  getEmployee(filters: IHealthComunityFilters = {}): Observable<IPageableData<EmployeeInfoViewModel>> {
		return this.httpService.getEmployee(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => EmployeeInfoViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

  addTeam(payload: any): Observable<any> {
		return this.httpService.addTeam(payload).pipe(map(response => response));
	}

  editTeam(payload: any, teamId: string | number | null): Observable<any> {
		return this.httpService.editTeam(payload, teamId).pipe(map(response => response));
	}

  deleteTeam(teamId: string | number): Observable<any> {
		return this.httpService.deleteTeam(teamId).pipe(map(response => response));
	}
}
