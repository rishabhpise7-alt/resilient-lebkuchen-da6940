using UnityEngine;

namespace RPStudios.RPFrontline
{
    [RequireComponent(typeof(CharacterController))]
    public class FPSController : MonoBehaviour
    {
        [Header("Movement Options")]
        public float walkSpeed = 6.5f;
        public float sprintSpeed = 11.5f;
        public float crouchSpeed = 3.5f;
        public float proneSpeed = 1.8f;
        public float gravity = -22.0f;
        public float jumpHeight = 1.8f;

        [Header("Camera & ADS")]
        public Transform cameraTransform;
        public Camera playerCamera;
        public float lookSensitivity = 1.2f;
        public float defaultFOV = 75f;
        public float adsFOV = 40f;

        [Header("Health & Armor")]
        public float health = 100f;
        public float maxHealth = 100f;
        public float armor = 100f;
        public float maxArmor = 100f;

        public enum Stance { Stand, Crouch, Prone }
        public Stance currentStance = Stance.Stand;

        private CharacterController controller;
        private Vector3 velocity;
        private Vector2 moveInput;
        private Vector2 lookInput;
        private float pitch = 0f;
        private bool isSprinting = false;
        public bool isADS = false;

        private void Awake()
        {
            controller = GetComponent<CharacterController>();
        }

        public void SetMoveInput(Vector2 input) => moveInput = input;
        public void SetLookInput(Vector2 input) => lookInput = input;
        public void SetSprint(bool sprinting) => isSprinting = sprinting;

        private void Update()
        {
            HandleLook();
            HandleMovement();
            HandleADS();
        }

        private void HandleLook()
        {
            pitch -= lookInput.y * lookSensitivity * 0.1f;
            pitch = Mathf.Clamp(pitch, -88f, 88f);
            if (cameraTransform != null) cameraTransform.localRotation = Quaternion.Euler(pitch, 0f, 0f);
            transform.Rotate(Vector3.up * (lookInput.x * lookSensitivity * 0.1f));
        }

        private void HandleMovement()
        {
            bool isGrounded = controller.isGrounded;
            if (isGrounded && velocity.y < 0) velocity.y = -2f;

            float currentSpeed = walkSpeed;
            if (currentStance == Stance.Crouch) currentSpeed = crouchSpeed;
            else if (currentStance == Stance.Prone) currentSpeed = proneSpeed;
            else if (isSprinting && moveInput.y > 0) currentSpeed = sprintSpeed;

            Vector3 move = transform.right * moveInput.x + transform.forward * moveInput.y;
            controller.Move(move * currentSpeed * Time.deltaTime);

            velocity.y += gravity * Time.deltaTime;
            controller.Move(velocity * Time.deltaTime);
        }

        private void HandleADS()
        {
            if (playerCamera == null) return;
            float targetFOV = isADS ? adsFOV : defaultFOV;
            playerCamera.fieldOfView = Mathf.Lerp(playerCamera.fieldOfView, targetFOV, Time.deltaTime * 12f);
        }

        public void ToggleCrouch()
        {
            currentStance = (currentStance == Stance.Crouch) ? Stance.Stand : Stance.Crouch;
            controller.height = (currentStance == Stance.Crouch) ? 1.2f : 1.8f;
        }

        public void ToggleProne()
        {
            currentStance = (currentStance == Stance.Prone) ? Stance.Stand : Stance.Prone;
            controller.height = (currentStance == Stance.Prone) ? 0.5f : 1.8f;
        }

        public void Jump()
        {
            if (controller.isGrounded && currentStance == Stance.Stand)
            {
                velocity.y = Mathf.Sqrt(jumpHeight * -2f * gravity);
            }
        }

        public void TakeDamage(float amount)
        {
            float dmg = amount;
            if (armor > 0)
            {
                float absorbed = Mathf.Min(armor, dmg * 0.6f);
                armor -= absorbed;
                dmg -= absorbed;
            }
            health = Mathf.Max(0, health - dmg);
        }
    }
}
