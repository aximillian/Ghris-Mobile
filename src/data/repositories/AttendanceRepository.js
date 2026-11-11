import {Logger} from "../../infrastructure/logger/Logger";
import {AppError} from "../../infrastructure/error/AppError";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  resolveRejectionLevel,
  resolveRejectionNotes,
} from "../../shared/utils/StatusBadgeHelper";

const TODAY_ATTENDANCE_KEY = "@today_attendance";

// Maps a raw attendance item (PascalCase API DTO) to the domain entity.
// Optional relations (project/user/currentApprover) resolve to undefined
// when absent in the response.
const mapAttendance = item => ({
  id: item.AttendanceId,
  // §3.4: tanggal KERJA; data lama tanpa kolom ini jatuh ke tanggal tugas diterima.
  workDate: item.AttendanceWorkDate || item.AttendanceDateTaskReceived,
  attendanceDateTaskReceived: item.AttendanceDateTaskReceived,
  attendanceStartTime: item.AttendanceStartTime,
  attendanceEndTime: item.AttendanceEndTime,
  attendanceActivity: item.AttendanceActivity,
  attendanceTaskDueDate: item.AttendanceTaskDueDate,
  projectId: item.ProjectId,
  attendanceFile: item.AttendancePath,
  approvalStatus: item.ApprovalStatus,
  // 'lead' | 'hr' | null — cuma terisi kalau approvalStatus === 'rejected'.
  rejectionLevel: resolveRejectionLevel(item.approvals),
  rejectionNotes: resolveRejectionNotes(item.approvals),
  currentApproverId: item.CurrentApproverId,
  projectName: item.project?.ProjectName,
  userName: item.user?.UserName,
  userEmail: item.user?.UserEmail,
  // TK nonaktif: pengajuan ditahan, tidak bisa diputuskan (Lead/HR).
  isOnHold: item.user?.IsActive === false,
  // §2.4 (OPEN-34): TK hanya melihat PERAN penyetuju ("Lead"), bukan nama/email.
  approverRole: item.currentApprover?.role?.RoleName,
  // Data lama: presensi Team tanpa Lead dulu langsung final tanpa baris approval.
  withoutLead:
    item.ApprovalStatus === "approved_lead" &&
    Array.isArray(item.approvals) &&
    item.approvals.length === 0,
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

export class AttendanceRepository {
  constructor(remoteDataSource) {
    this.remoteDataSource = remoteDataSource;
  }

  async createAttendance(request) {
    try {
      Logger.info("📝 AttendanceRepository.createAttendance");

      const response = await this.remoteDataSource.createAttendance(request);
      // Server mengembalikan { attendance, approver }.
      const created = response.data?.attendance || response.data;

      // Normalize date to YYYY-MM-DD format using local date
      let normalizedDate = created.AttendanceDateTaskReceived;
      try {
        // Try to parse and normalize the date
        const dateObj = new Date(created.AttendanceDateTaskReceived);
        normalizedDate = `${dateObj.getFullYear()}-${String(
          dateObj.getMonth() + 1,
        ).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
      } catch (e) {
        // If parsing fails, use the original value
        Logger.warn(
          "Could not normalize date, using original:",
          normalizedDate,
        );
      }

      const attendance = {
        ...mapAttendance(created),
        attendanceDateTaskReceived: normalizedDate,
      };

      // Save to local storage for today's attendance
      Logger.info("Saving attendance with date:", normalizedDate);
      await AsyncStorage.setItem(
        TODAY_ATTENDANCE_KEY,
        JSON.stringify(attendance),
      );

      Logger.info("✅ Attendance created successfully");
      return attendance;
    } catch (error) {
      Logger.error("❌ AttendanceRepository.createAttendance error:", error);

      throw AppError.from(error, "Failed to create attendance");
    }
  }

  async getTodayAttendance() {
    try {
      const data = await AsyncStorage.getItem(TODAY_ATTENDANCE_KEY);
      if (!data) {
        Logger.info("No attendance data in storage");
        return null;
      }

      const attendance = JSON.parse(data);

      // Check if it's today's attendance using local date
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        "0",
      )}-${String(now.getDate()).padStart(2, "0")}`;

      // §3.4: "presensi hari ini" = tanggal KERJA hari ini.
      const storedDate = String(
        attendance.workDate || attendance.attendanceDateTaskReceived || "",
      ).slice(0, 10);
      Logger.info("Comparing dates:", {
        storedDate,
        todayDate: today,
        isMatch: storedDate === today,
      });

      if (storedDate !== today) {
        // Clear old data
        Logger.info("Clearing old attendance data");
        await AsyncStorage.removeItem(TODAY_ATTENDANCE_KEY);
        return null;
      }

      Logger.info("Returning today attendance");
      return attendance;
    } catch (error) {
      Logger.error("❌ Failed to get today attendance:", error);
      return null;
    }
  }

  async getMyAttendance(page, limit) {
    try {
      Logger.info("📝 AttendanceRepository.getMyAttendance", {page, limit});

      const response = await this.remoteDataSource.getMyAttendance(page, limit);

      Logger.info(
        "📊 Raw response structure:",
        JSON.stringify(response, null, 2),
      );

      const attendances = response.data.data.map(mapAttendance);

      Logger.info(
        "✅ My attendance fetched successfully:",
        attendances.length,
        "items",
      );

      return {
        data: attendances,
        totalCount: response.data.total,
        totalPages: response.data.totalPages,
      };
    } catch (error) {
      Logger.error("❌ AttendanceRepository.getMyAttendance error:", error);

      throw AppError.from(error, "Failed to fetch my attendance");
    }
  }

  async getPendingApprovals(page, limit) {
    try {
      Logger.info("📝 AttendanceRepository.getPendingApprovals", {page, limit});

      const response = await this.remoteDataSource.getPendingApprovals(
        page,
        limit,
      );

      const attendances = response.data.data.map(mapAttendance);

      Logger.info(
        "✅ Pending approvals fetched successfully:",
        attendances.length,
        "items",
      );

      return {
        data: attendances,
        page: response.data.page,
        limit: response.data.limit,
        total: response.data.total,
        totalPages: response.data.totalPages,
      };
    } catch (error) {
      Logger.error("❌ AttendanceRepository.getPendingApprovals error:", error);

      throw AppError.from(error, "Failed to fetch pending approvals");
    }
  }

  async approveAttendance(request) {
    try {
      Logger.info("📝 AttendanceRepository.approveAttendance", request);

      const response = await this.remoteDataSource.approveAttendance(request);

      const attendance = mapAttendance(response.data.attendance);

      Logger.info("✅ Attendance approved/rejected successfully");
      return attendance;
    } catch (error) {
      Logger.error("❌ AttendanceRepository.approveAttendance error:", error);

      throw AppError.from(error, "Failed to approve/reject attendance");
    }
  }

  async updateAttendance(request) {
    try {
      Logger.info("📝 AttendanceRepository.updateAttendance", request);

      const response = await this.remoteDataSource.updateAttendance(request);

      const attendance = mapAttendance(response.data);

      Logger.info("✅ Attendance updated successfully");
      return attendance;
    } catch (error) {
      Logger.error("❌ AttendanceRepository.updateAttendance error:", error);

      throw AppError.from(error, "Failed to update attendance");
    }
  }

  async deleteAttendance(request) {
    try {
      Logger.info("📝 AttendanceRepository.deleteAttendance", request);

      await this.remoteDataSource.deleteAttendance(request);

      Logger.info("✅ Attendance deleted successfully");
    } catch (error) {
      Logger.error("❌ AttendanceRepository.deleteAttendance error:", error);

      throw AppError.from(error, "Failed to delete attendance");
    }
  }

  async getAttendanceById(attendanceId) {
    try {
      Logger.info("📝 AttendanceRepository.getAttendanceById", attendanceId);

      const response = await this.remoteDataSource.getAttendanceById(
        attendanceId,
      );

      const attendance = mapAttendance(response.data);

      Logger.info("✅ Attendance detail fetched successfully");
      return attendance;
    } catch (error) {
      Logger.error("❌ AttendanceRepository.getAttendanceById error:", error);

      throw AppError.from(error, "Failed to fetch attendance detail");
    }
  }

  async getApprovedAttendance(page, limit) {
    try {
      Logger.info("📋 AttendanceRepository.getApprovedAttendance", {
        page,
        limit,
      });

      const response = await this.remoteDataSource.getApprovedAttendance(
        page,
        limit,
      );

      const attendances = response.data.data.map(mapAttendance);

      Logger.info(
        "✅ Approved attendance fetched successfully:",
        attendances.length,
        "items",
      );

      return {
        data: attendances,
        page: response.data.page,
        limit: response.data.limit,
        total: response.data.total,
        totalPages: response.data.totalPages,
      };
    } catch (error) {
      Logger.error(
        "❌ AttendanceRepository.getApprovedAttendance error:",
        error,
      );

      throw AppError.from(error, "Failed to fetch approved attendance");
    }
  }
}
