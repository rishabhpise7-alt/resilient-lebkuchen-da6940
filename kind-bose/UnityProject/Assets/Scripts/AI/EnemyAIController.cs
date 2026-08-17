using UnityEngine;
using UnityEngine.AI;

namespace RPStudios.RPFrontline
{
    [RequireComponent(typeof(NavMeshAgent))]
    public class EnemyAIController : MonoBehaviour
    {
        public enum AIState { Patrol, Alert, Engage, Dead }
        public AIState currentState = AIState.Patrol;

        public int faction = 1; // 0 = Allied, 1 = Hostile
        public int health = 100;
        public float detectionRadius = 35f;
        public float attackRadius = 18f;
        public float fireRate = 0.25f;

        public Transform targetTransform;
        private NavMeshAgent agent;
        private float lastFireTime = 0f;

        private void Start()
        {
            agent = GetComponent<NavMeshAgent>();
            if (targetTransform == null)
            {
                FPSController player = FindObjectOfType<FPSController>();
                if (player != null) targetTransform = player.transform;
            }
        }

        private void Update()
        {
            if (currentState == AIState.Dead || targetTransform == null) return;

            float dist = Vector3.Distance(transform.position, targetTransform.position);

            if (dist <= attackRadius)
            {
                currentState = AIState.Engage;
                agent.SetDestination(transform.position); // Hold position and shoot
                transform.LookAt(targetTransform);

                if (Time.time - lastFireTime > fireRate)
                {
                    lastFireTime = Time.time;
                    // Fire burst at player
                    FPSController p = targetTransform.GetComponent<FPSController>();
                    if (p != null && Random.value < 0.6f)
                    {
                        p.TakeDamage(12f);
                    }
                }
            }
            else if (dist <= detectionRadius)
            {
                currentState = AIState.Alert;
                agent.SetDestination(targetTransform.position);
            }
            else
            {
                currentState = AIState.Patrol;
            }
        }

        public void TakeDamage(int damage)
        {
            if (currentState == AIState.Dead) return;
            health -= damage;
            if (health <= 0) Die();
        }

        private void Die()
        {
            currentState = AIState.Dead;
            if (agent != null) agent.isStopped = true;
            if (GameManager.Instance != null) GameManager.Instance.RegisterKill(faction);
            Destroy(gameObject, 3.0f);
        }
    }
}
