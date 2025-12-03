export class PrsKraRequest {
    
  UniversityId: number;
  RoleId: number;
  LoginUserId: number;
  Locationid?: number | null;
  SchoolId?: number | null;
  InstituteId?: number | null;
  DepartmentId?: number | null;
  DepartmentGroupId?: number | null;
  universityId: number;
  roleId: number;
 
  constructor(
    UniversityId: number,
    RoleId: number,
    LoginUserId: number,
    Locationid?: number | null,
    SchoolId?: number | null,
    InstituteId?: number | null,
    DepartmentId?: number | null,
    DepartmentGroupId?: number | null
  ) {
    this.UniversityId = UniversityId;
    this.RoleId = RoleId;
    this.LoginUserId = LoginUserId;
    this.Locationid = Locationid ?? null;
    this.SchoolId = SchoolId ?? null;
    this.InstituteId = InstituteId ?? null;
    this.DepartmentId = DepartmentId ?? null;
    this.DepartmentGroupId = DepartmentGroupId ?? null;
  }
  
}

