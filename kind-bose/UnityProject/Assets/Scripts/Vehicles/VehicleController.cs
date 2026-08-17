using UnityEngine;

namespace RPStudios.RPFrontline
{
    public class VehicleController : MonoBehaviour
    {
        public string vehicleName = "PANTHER APC";
        public float motorTorque = 1500f;
        public float maxSteerAngle = 30f;
        public float brakeTorque = 3000f;

        public WheelCollider[] driveWheels;
        public WheelCollider[] steerWheels;

        private float accelInput;
        private float steerInput;

        public void Drive(float accel, float steer)
        {
            accelInput = accel;
            steerInput = steer;

            foreach (var wheel in driveWheels)
            {
                if (wheel != null) wheel.motorTorque = accelInput * motorTorque;
            }

            foreach (var wheel in steerWheels)
            {
                if (wheel != null) wheel.steerAngle = steerInput * maxSteerAngle;
            }
        }
    }
}
