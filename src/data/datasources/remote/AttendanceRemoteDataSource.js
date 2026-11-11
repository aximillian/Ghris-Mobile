import {Logger} from "../../../infrastructure/logger/Logger";

export class AttendanceRemoteDataSource {
  constructor(httpClient) {
    this.httpClient = httpClient;
  }

  async createAttendance(request) {
    try {
      Logger.info("📡 AttendanceRemoteDataSource.createAttendance");

      // Create FormData for multipart/form-data
      const formData = new FormData();
      if (request.attendanceWorkDate) {
        formData.append("AttendanceWorkDate", request.attendanceWorkDate);
      }
      formData.append(
        "AttendanceDateTaskReceived",
        request.attendanceDateTaskReceived,
      );
      formData.append("AttendanceStartTime", request.attendanceStartTime);
      formData.append("AttendanceEndTime", request.attendanceEndTime);
      formData.append("AttendanceActivity", request.attendanceActivity);
      formData.append("AttendanceTaskDueDate", request.attendanceTaskDueDate);
      formData.append("ProjectId", request.projectId);

      // Append file if exists
      if (request.attendanceFile) {
        formData.append("attendanceFile", request.attendanceFile);
      }

      const response = await this.httpClient.post(
        "/attendance/create",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      Logger.info("✅ Attendance created:", response);
      return response;
    } catch (error) {
      Logger.error(
        "❌ AttendanceRemoteDataSource.createAttendance error:",
        error,
      );
      throw error;
    }
  }

  async getMyAttendance(page, limit) {
    try {
      Logger.info("📡 AttendanceRemoteDataSource.getMyAttendance", {
        page,
        limit,
      });

      const response = await this.httpClient.post("/attendance/my-attendance", {
        page,
        limit,
      });

      Logger.info(
        "✅ My attendance fetched:",
        response.data.data.length,
        "items",
      );
      return response;
    } catch (error) {
      Logger.error(
        "❌ AttendanceRemoteDataSource.getMyAttendance error:",
        error,
      );
      throw error;
    }
  }

  async getPendingApprovals(page, limit) {
    try {
      Logger.info("📡 AttendanceRemoteDataSource.getPendingApprovals", {
        page,
        limit,
      });

      const response = await this.httpClient.post(
        "/attendance/pending-approval",
        {
          page,
          limit,
        },
      );

      Logger.info(
        "✅ Pending approvals fetched:",
        response.data.data.length,
        "items",
      );
      return response;
    } catch (error) {
      Logger.error(
        "❌ AttendanceRemoteDataSource.getPendingApprovals error:",
        error,
      );
      throw error;
    }
  }

  async approveAttendance(request) {
    try {
      Logger.info("📡 AttendanceRemoteDataSource.approveAttendance", request);

      const response = await this.httpClient.post("/attendance/approve", {
        AttendanceId: request.attendanceId,
        action: request.action,
        notes: request.notes,
        // Versi yang dilihat Lead; berubah sejak itu → server menolak 409.
        ExpectedUpdatedAt: request.expectedUpdatedAt,
      });

      Logger.info("✅ Attendance approved/rejected");
      return response;
    } catch (error) {
      Logger.error(
        "❌ AttendanceRemoteDataSource.approveAttendance error:",
        error,
      );
      throw error;
    }
  }

  async updateAttendance(request) {
    try {
      Logger.info("📡 AttendanceRemoteDataSource.updateAttendance", request);

      // Create FormData for multipart/form-data
      const formData = new FormData();
      formData.append("AttendanceId", request.attendanceId);

      if (request.attendanceWorkDate) {
        formData.append("AttendanceWorkDate", request.attendanceWorkDate);
      }
      if (request.attendanceDateTaskReceived) {
        formData.append(
          "AttendanceDateTaskReceived",
          request.attendanceDateTaskReceived,
        );
      }
      if (request.attendanceStartTime) {
        formData.append("AttendanceStartTime", request.attendanceStartTime);
      }
      if (request.attendanceEndTime) {
        formData.append("AttendanceEndTime", request.attendanceEndTime);
      }
      if (request.attendanceActivity) {
        formData.append("AttendanceActivity", request.attendanceActivity);
      }
      if (request.attendanceTaskDueDate) {
        formData.append("AttendanceTaskDueDate", request.attendanceTaskDueDate);
      }
      if (request.projectId) {
        formData.append("ProjectId", request.projectId);
      }
      if (request.attendanceFile) {
        formData.append("attendanceFile", request.attendanceFile);
      }

      const response = await this.httpClient.post(
        "/attendance/update",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      Logger.info("✅ Attendance updated");
      return response;
    } catch (error) {
      Logger.error(
        "❌ AttendanceRemoteDataSource.updateAttendance error:",
        error,
      );
      throw error;
    }
  }

  async deleteAttendance(request) {
    try {
      Logger.info("📡 AttendanceRemoteDataSource.deleteAttendance", request);

      const response = await this.httpClient.post("/attendance/delete", {
        AttendanceId: request.attendanceId,
      });

      Logger.info("✅ Attendance deleted");
      return response;
    } catch (error) {
      Logger.error(
        "❌ AttendanceRemoteDataSource.deleteAttendance error:",
        error,
      );
      throw error;
    }
  }

  async getAttendanceById(attendanceId) {
    try {
      Logger.info(
        "📡 AttendanceRemoteDataSource.getAttendanceById",
        attendanceId,
      );

      const response = await this.httpClient.post("/attendance/detail", {
        AttendanceId: attendanceId,
      });

      Logger.info("✅ Attendance detail fetched");
      return response;
    } catch (error) {
      Logger.error(
        "❌ AttendanceRemoteDataSource.getAttendanceById error:",
        error,
      );
      throw error;
    }
  }

  async getApprovedAttendance(page, limit) {
    try {
      Logger.info("📡 AttendanceRemoteDataSource.getApprovedAttendance", {
        page,
        limit,
      });

      const response = await this.httpClient.post("/attendance/approved-list", {
        page,
        limit,
      });

      Logger.info(
        "✅ Approved attendance fetched:",
        response.data.data.length,
        "items",
      );
      return response;
    } catch (error) {
      Logger.error(
        "❌ AttendanceRemoteDataSource.getApprovedAttendance error:",
        error,
      );
      throw error;
    }
  }
}
